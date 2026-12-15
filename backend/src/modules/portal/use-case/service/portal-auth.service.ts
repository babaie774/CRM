import { normalizePhone } from '@modules/base/core/domain/util';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  MESSAGE_SENDER_PORT,
  MessageSenderPort,
} from '@modules/communication/use-case/port';
import {
  PASSWORD_HASHER_PORT,
  PasswordHasherPort,
} from '@modules/identity/use-case/port';
import {
  TENANT_LOOKUP_PORT,
  TenantLookupPort,
} from '@modules/tenant/use-case/port';

import { Inject, Injectable, Logger } from '@nestjs/common';

import {
  PORTAL_ACCESS_TTL_SECONDS,
  PORTAL_CODE_PLACEHOLDER,
  PORTAL_LOCK_MINUTES,
  PORTAL_LOGIN_MAX_FAILURES,
  PORTAL_MESSAGES,
  PORTAL_REFRESH_TTL_SECONDS,
  PORTAL_RESET_MAX_ATTEMPTS,
  PORTAL_RESET_TTL_MINUTES,
  PORTAL_SMS,
} from '../../domain/constant';
import { PortalAccount } from '../../domain/entity';
import { PortalAccountStatus } from '../../domain/enum';
import {
  PORTAL_ACCOUNT_REPOSITORY_TOKEN,
  PORTAL_INVITE_LOOKUP_TOKEN,
  PORTAL_SESSION_REPOSITORY_TOKEN,
  PortalAccountRepositoryPort,
  PortalActor,
  PortalInviteLookupPort,
  PortalSessionRepositoryPort,
} from '../../domain/interface';
import {
  isSameHex,
  randomCode,
  randomToken,
  sha256Hex,
} from '../../domain/util';
import {
  AcceptPortalInviteRequestDto,
  PortalChangePasswordRequestDto,
  PortalLoginRequestDto,
  PortalResetConfirmRequestDto,
  PortalResetRequestDto,
  PortalSessionResponseDto,
} from '../dto';

import { PortalTokenService } from './portal-token.service';

export interface PortalClient {
  userAgent: string | null;
  ipAddress: string | null;
}

export interface PortalTokens {
  accessToken: string;
  refreshToken: string;
  accessTtlSeconds: number;
  refreshTtlSeconds: number;
}

const MS_IN_SECOND = 1000;
const MS_IN_MINUTE = 60_000;
/** A new reset code is not sent sooner than this after the last one. */
const RESET_RESEND_GAP_MS = MS_IN_MINUTE;
const TOKEN_SEPARATOR = '.';

const minutesFromNow = (minutes: number): Date =>
  new Date(Date.now() + minutes * MS_IN_MINUTE);

/**
 * Customer portal sign-in (21.02): accept an invite by setting a password,
 * log in with phone and password, refresh, reset by SMS code, change the
 * password, and see or close the account's sessions.
 */
@Injectable()
export class PortalAuthService {
  private readonly logger = new Logger(PortalAuthService.name);

  constructor(
    @Inject(PORTAL_ACCOUNT_REPOSITORY_TOKEN)
    private readonly accounts: PortalAccountRepositoryPort,
    @Inject(PORTAL_INVITE_LOOKUP_TOKEN)
    private readonly invites: PortalInviteLookupPort,
    @Inject(PORTAL_SESSION_REPOSITORY_TOKEN)
    private readonly sessions: PortalSessionRepositoryPort,
    @Inject(TENANT_LOOKUP_PORT) private readonly tenants: TenantLookupPort,
    @Inject(PASSWORD_HASHER_PORT) private readonly hasher: PasswordHasherPort,
    @Inject(MESSAGE_SENDER_PORT) private readonly sms: MessageSenderPort,
    private readonly tokens: PortalTokenService,
    private readonly context: RequestContextService
  ) {}

  async acceptInvite(
    input: AcceptPortalInviteRequestDto,
    client: PortalClient
  ): Promise<PortalTokens> {
    const account = await this.invites.findByInviteHash(sha256Hex(input.token));
    if (
      !account ||
      account.status === PortalAccountStatus.DISABLED ||
      !account.inviteExpiresAt ||
      account.inviteExpiresAt < new Date()
    ) {
      throw AppException.badRequest(PORTAL_MESSAGES.INVITE_INVALID);
    }
    return this.context.runAsTenantSystem(account.tenantId, async () => {
      await this.accounts.update(account.id, {
        passwordHash: await this.hasher.hash(input.password),
        status: PortalAccountStatus.ACTIVE,
        inviteTokenHash: null,
        inviteExpiresAt: null,
        failedLogins: 0,
        lockedUntil: null,
        lastLoginAt: new Date(),
      });
      return this.openSession(account, client);
    });
  }

  async login(
    input: PortalLoginRequestDto,
    client: PortalClient
  ): Promise<PortalTokens> {
    const tenantId = await this.tenantOf(input.tenantSlug);
    if (!tenantId)
      throw AppException.unauthorized(PORTAL_MESSAGES.LOGIN_FAILED);
    return this.context.runAsTenantSystem(tenantId, async () => {
      const account = await this.accounts.findByPhoneWithSecrets(
        normalizePhone(input.phone)
      );
      if (account?.lockedUntil && account.lockedUntil > new Date()) {
        throw AppException.unauthorized(PORTAL_MESSAGES.LOCKED);
      }
      const isValid =
        account?.status === PortalAccountStatus.ACTIVE &&
        (await this.hasher.verify(input.password, account.passwordHash));
      if (!account || !isValid) {
        if (account) await this.recordFailure(account);
        throw AppException.unauthorized(PORTAL_MESSAGES.LOGIN_FAILED);
      }
      await this.accounts.update(account.id, {
        failedLogins: 0,
        lockedUntil: null,
        lastLoginAt: new Date(),
      });
      return this.openSession(account, client);
    });
  }

  async refresh(refreshToken: string | undefined): Promise<PortalTokens> {
    const [sessionId, secret] = (refreshToken ?? '').split(TOKEN_SEPARATOR);
    const session = sessionId
      ? await this.sessions.findActive(sessionId)
      : null;
    if (
      !session ||
      !secret ||
      !isSameHex(session.refreshTokenHash, sha256Hex(secret))
    ) {
      throw AppException.unauthorized(PORTAL_MESSAGES.SESSION_EXPIRED);
    }
    return this.context.runAsTenantSystem(session.tenantId, async () => {
      const account = await this.accounts.findById(session.accountId);
      if (account?.status !== PortalAccountStatus.ACTIVE) {
        await this.sessions.revoke(session.id, session.accountId);
        throw AppException.unauthorized(PORTAL_MESSAGES.SESSION_EXPIRED);
      }
      const nextSecret = randomToken();
      await this.sessions.rotate(
        session.id,
        sha256Hex(nextSecret),
        this.refreshExpiry()
      );
      return this.issue(account, session.id, nextSecret);
    });
  }

  async logout(refreshToken: string | undefined): Promise<void> {
    const [sessionId] = (refreshToken ?? '').split(TOKEN_SEPARATOR);
    const session = sessionId
      ? await this.sessions.findActive(sessionId)
      : null;
    if (session) await this.sessions.revoke(session.id, session.accountId);
  }

  /** Always the same answer, so the endpoint does not reveal who has an account. */
  async requestReset(input: PortalResetRequestDto): Promise<void> {
    const tenantId = await this.tenantOf(input.tenantSlug);
    if (!tenantId) return;
    await this.context.runAsTenantSystem(tenantId, async () => {
      const account = await this.accounts.findByPhoneWithSecrets(
        normalizePhone(input.phone)
      );
      if (account?.status !== PortalAccountStatus.ACTIVE) return;
      const lastSentAt = account.resetExpiresAt
        ? account.resetExpiresAt.getTime() -
          PORTAL_RESET_TTL_MINUTES * MS_IN_MINUTE
        : 0;
      if (Date.now() - lastSentAt < RESET_RESEND_GAP_MS) return;
      const code = randomCode();
      await this.accounts.update(account.id, {
        resetCodeHash: sha256Hex(code),
        resetExpiresAt: minutesFromNow(PORTAL_RESET_TTL_MINUTES),
        resetAttempts: 0,
      });
      await this.sendSms(
        account.phone,
        PORTAL_SMS.RESET_CODE.replace(PORTAL_CODE_PLACEHOLDER, code)
      );
    });
  }

  async confirmReset(input: PortalResetConfirmRequestDto): Promise<void> {
    const tenantId = await this.tenantOf(input.tenantSlug);
    if (!tenantId) throw AppException.badRequest(PORTAL_MESSAGES.RESET_INVALID);
    await this.context.runAsTenantSystem(tenantId, async () => {
      const account = await this.accounts.findByPhoneWithSecrets(
        normalizePhone(input.phone)
      );
      if (
        account?.status !== PortalAccountStatus.ACTIVE ||
        !account.resetCodeHash ||
        !account.resetExpiresAt ||
        account.resetExpiresAt < new Date() ||
        account.resetAttempts >= PORTAL_RESET_MAX_ATTEMPTS
      ) {
        throw AppException.badRequest(PORTAL_MESSAGES.RESET_INVALID);
      }
      if (!isSameHex(account.resetCodeHash, sha256Hex(input.code))) {
        await this.accounts.update(account.id, {
          resetAttempts: account.resetAttempts + 1,
        });
        throw AppException.badRequest(PORTAL_MESSAGES.RESET_INVALID);
      }
      await this.accounts.update(account.id, {
        passwordHash: await this.hasher.hash(input.password),
        resetCodeHash: null,
        resetExpiresAt: null,
        resetAttempts: 0,
        failedLogins: 0,
        lockedUntil: null,
      });
      await this.sessions.revokeAll(account.id);
    });
  }

  /** Closes every other session of the account. */
  changePassword(
    actor: PortalActor,
    input: PortalChangePasswordRequestDto
  ): Promise<void> {
    return this.context.runAsTenantSystem(actor.tenantId, async () => {
      const account = await this.accounts.findByIdWithSecrets(actor.accountId);
      if (
        !account ||
        !(await this.hasher.verify(input.currentPassword, account.passwordHash))
      ) {
        throw AppException.badRequest(PORTAL_MESSAGES.PASSWORD_WRONG);
      }
      await this.accounts.update(account.id, {
        passwordHash: await this.hasher.hash(input.password),
      });
      await this.sessions.revokeAll(account.id, actor.sessionId);
    });
  }

  listSessions(actor: PortalActor): Promise<PortalSessionResponseDto[]> {
    return this.context.runAsTenantSystem(actor.tenantId, async () => {
      const sessions = await this.sessions.findActiveForAccount(
        actor.accountId
      );
      return sessions.map(session =>
        PortalSessionResponseDto.fromEntity(session, actor.sessionId)
      );
    });
  }

  async revokeSession(actor: PortalActor, sessionId: string): Promise<void> {
    if (!(await this.sessions.revoke(sessionId, actor.accountId))) {
      throw AppException.notFound();
    }
  }

  private async tenantOf(slug: string): Promise<string | null> {
    const tenant = await this.tenants.findAccessBySlug(
      slug.trim().toLowerCase()
    );
    return tenant?.isActive ? tenant.tenantId : null;
  }

  private async recordFailure(account: PortalAccount): Promise<void> {
    const failedLogins = account.failedLogins + 1;
    const isLocked = failedLogins >= PORTAL_LOGIN_MAX_FAILURES;
    await this.accounts.update(account.id, {
      failedLogins: isLocked ? 0 : failedLogins,
      lockedUntil: isLocked ? minutesFromNow(PORTAL_LOCK_MINUTES) : null,
    });
  }

  private async openSession(
    account: PortalAccount,
    client: PortalClient
  ): Promise<PortalTokens> {
    const secret = randomToken();
    const session = await this.sessions.create({
      accountId: account.id,
      refreshTokenHash: sha256Hex(secret),
      userAgent: client.userAgent,
      ipAddress: client.ipAddress,
      expiresAt: this.refreshExpiry(),
      lastUsedAt: new Date(),
    });
    return this.issue(account, session.id, secret);
  }

  private async issue(
    account: PortalAccount,
    sessionId: string,
    secret: string
  ): Promise<PortalTokens> {
    return {
      accessToken: await this.tokens.sign({
        sub: account.id,
        tenantId: account.tenantId,
        contactId: account.contactId,
        sid: sessionId,
      }),
      refreshToken: `${sessionId}${TOKEN_SEPARATOR}${secret}`,
      accessTtlSeconds: PORTAL_ACCESS_TTL_SECONDS,
      refreshTtlSeconds: PORTAL_REFRESH_TTL_SECONDS,
    };
  }

  private refreshExpiry(): Date {
    return new Date(Date.now() + PORTAL_REFRESH_TTL_SECONDS * MS_IN_SECOND);
  }

  /** SMS problems are logged, never shown: the caller learns nothing. */
  async sendSms(phone: string, text: string): Promise<void> {
    try {
      await this.sms.sendSms({ phone, text });
    } catch (error) {
      this.logger.warn(`Portal SMS failed: ${(error as Error).message}`);
    }
  }
}
