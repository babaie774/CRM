import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';

import { AuditAction } from '@modules/base/audit/domain/enum';
import { AuditService } from '@modules/base/audit/use-case/service';
import { PackageKey, RoleType } from '@modules/base/auth/domain/enum';
import { AccessTokenService } from '@modules/base/auth/use-case/service';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import {
  TENANT_LOOKUP_PORT,
  TenantAccessInfo,
  TenantLookupPort,
} from '@modules/tenant/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  AUDIT_ENTITY_SESSION,
  IDENTITY_MESSAGES,
  REFRESH_TOKEN_BYTES,
} from '../../domain/constant';
import { AuthSession, User } from '../../domain/entity';
import { SupportAccessStatus } from '../../domain/enum';
import {
  PLATFORM_STAFF_REPOSITORY_TOKEN,
  PlatformStaffRepositoryPort,
  SESSION_REPOSITORY_TOKEN,
  SessionRepositoryPort,
  SUPPORT_ACCESS_REPOSITORY_TOKEN,
  SupportAccessRepositoryPort,
  USER_REPOSITORY_TOKEN,
  UserRepositoryPort,
} from '../../domain/interface';
import {
  LoginRequestDto,
  ProfileResponseDto,
  SessionResponseDto,
} from '../dto';

import { PasswordService } from './password.service';

export interface ClientInfo {
  userAgent: string | null;
  ipAddress: string | null;
}

export interface IssuedTokens {
  accessToken: string;
  refreshToken: string;
  accessTtlSeconds: number;
  refreshTtlSeconds: number;
  profile: ProfileResponseDto;
}

interface Subject {
  id: string;
  fullName: string;
  phone: string;
  role: RoleType;
  tenant: TenantAccessInfo | null;
  /** Staff working inside the tenant with its approval (29.06). */
  supportAccessId: string | null;
}

const TOKEN_SEPARATOR = '.';

const sha256 = (value: string): string =>
  createHash('sha256').update(value).digest('hex');

const isSameHash = (left: string, right: string): boolean =>
  left.length === right.length &&
  timingSafeEqual(Buffer.from(left), Buffer.from(right));

@Injectable()
export class AuthService {
  private readonly refreshTtlSeconds: number;

  constructor(
    @Inject(USER_REPOSITORY_TOKEN) private readonly users: UserRepositoryPort,
    @Inject(PLATFORM_STAFF_REPOSITORY_TOKEN)
    private readonly staff: PlatformStaffRepositoryPort,
    @Inject(SESSION_REPOSITORY_TOKEN)
    private readonly sessions: SessionRepositoryPort,
    @Inject(SUPPORT_ACCESS_REPOSITORY_TOKEN)
    private readonly supportAccess: SupportAccessRepositoryPort,
    @Inject(TENANT_LOOKUP_PORT) private readonly tenants: TenantLookupPort,
    private readonly passwords: PasswordService,
    private readonly tokens: AccessTokenService,
    private readonly audit: AuditService
  ) {
    this.refreshTtlSeconds = tokens.refreshTtlSeconds;
  }

  async login(
    input: LoginRequestDto,
    client: ClientInfo
  ): Promise<IssuedTokens> {
    const subject = input.tenantSlug
      ? await this.checkTenantUser(input, input.tenantSlug, client)
      : await this.checkPlatformStaff(input.phone, input.password, client);
    const issued = await this.openSession(subject, client);
    await this.audit.recordEvent({
      entityType: AUDIT_ENTITY_SESSION,
      entityId: subject.id,
      action: AuditAction.LOGIN,
      tenantId: subject.tenant?.tenantId ?? null,
      actorUserId: subject.id,
      ipAddress: client.ipAddress,
    });
    return issued;
  }

  async refresh(refreshToken: string | undefined): Promise<IssuedTokens> {
    const [sessionId, secret] = (refreshToken ?? '').split(TOKEN_SEPARATOR);
    const session =
      sessionId && secret ? await this.sessions.findActive(sessionId) : null;
    if (
      !session ||
      !secret ||
      !isSameHash(session.refreshTokenHash, sha256(secret))
    ) {
      throw AppException.unauthorized(IDENTITY_MESSAGES.SESSION_EXPIRED);
    }
    const subject = await this.loadSubject(session);
    const nextSecret = randomBytes(REFRESH_TOKEN_BYTES).toString('base64url');
    await this.sessions.rotate(
      session.id,
      sha256(nextSecret),
      session.supportAccessId ? session.expiresAt : this.refreshExpiry()
    );
    return this.issue(subject, session.id, nextSecret);
  }

  async logout(
    refreshToken: string | undefined,
    actorSessionId?: string
  ): Promise<void> {
    const [tokenSessionId] = (refreshToken ?? '').split(TOKEN_SEPARATOR);
    const sessionId = actorSessionId ?? tokenSessionId;
    if (!sessionId) return;
    const session = await this.sessions.findActive(sessionId);
    if (!session) return;
    await this.sessions.revoke(session.id, session.subjectId);
    await this.audit.recordEvent({
      entityType: AUDIT_ENTITY_SESSION,
      entityId: session.subjectId,
      action: AuditAction.LOGOUT,
      tenantId: session.tenantId,
      actorUserId: session.subjectId,
    });
  }

  async getProfile(actor: {
    userId: string;
    tenantId: string | null;
    sessionId?: string;
  }): Promise<ProfileResponseDto> {
    const session = actor.sessionId
      ? await this.sessions.findActive(actor.sessionId)
      : null;
    if (session?.subjectId === actor.userId) {
      return this.toProfile(await this.loadSubject(session));
    }
    const subject = actor.tenantId
      ? await this.loadTenantSubject(actor.tenantId, actor.userId)
      : await this.loadStaffSubject(actor.userId);
    return this.toProfile(subject);
  }

  /** Opens a tenant session for platform staff after the owner approved it (29.06). */
  async openSupportSession(
    staffId: string,
    tenantId: string,
    supportAccessId: string,
    client: ClientInfo
  ): Promise<IssuedTokens> {
    const { subject, endsAt } = await this.loadSupportSubject(
      tenantId,
      staffId,
      supportAccessId
    );
    return this.openSession(subject, client, endsAt);
  }

  async listSessions(
    userId: string,
    currentSessionId: string | null
  ): Promise<SessionResponseDto[]> {
    const sessions = await this.sessions.findActiveForSubject(userId);
    return sessions.map(session =>
      SessionResponseDto.fromEntity(session, currentSessionId)
    );
  }

  async revokeSession(userId: string, sessionId: string): Promise<void> {
    if (!(await this.sessions.revoke(sessionId, userId))) {
      throw AppException.notFound();
    }
  }

  private async checkTenantUser(
    input: LoginRequestDto,
    slug: string,
    client: ClientInfo
  ): Promise<Subject> {
    const tenant = await this.tenants.findAccessBySlug(
      slug.trim().toLowerCase()
    );
    const user = tenant
      ? await this.users.findForLogin(tenant.tenantId, input.phone)
      : null;
    const isValid = user
      ? await this.passwords.verify(input.password, user.passwordHash)
      : false;
    if (!tenant || !user || !isValid || !user.isActive) {
      await this.recordFailedLogin(
        tenant?.tenantId ?? null,
        user?.id ?? null,
        client
      );
      throw AppException.unauthorized(IDENTITY_MESSAGES.LOGIN_FAILED);
    }
    if (!tenant.isActive) {
      throw AppException.forbidden(IDENTITY_MESSAGES.TENANT_INACTIVE);
    }
    if (user.isTwoFactorEnabled) {
      await this.checkSecondStep(user, input.otp, client);
    }
    await this.users.markLoggedIn(user.id);
    return {
      id: user.id,
      fullName: user.fullName,
      phone: user.phone,
      role: user.role,
      tenant,
      supportAccessId: null,
    };
  }

  /** Second step of sign-in (12.09): the code of the authenticator app. */
  private async checkSecondStep(
    user: User,
    otp: string | undefined,
    client: ClientInfo
  ): Promise<void> {
    if (!otp) {
      throw AppException.twoFactorRequired(
        IDENTITY_MESSAGES.TWO_FACTOR_REQUIRED
      );
    }
    if (!this.passwords.verifyOneTimeCode(user.twoFactorSecret, otp)) {
      await this.recordFailedLogin(user.tenantId, user.id, client);
      throw AppException.unauthorized(IDENTITY_MESSAGES.TWO_FACTOR_CODE_WRONG);
    }
  }

  private async checkPlatformStaff(
    phone: string,
    password: string,
    client: ClientInfo
  ): Promise<Subject> {
    const staff = await this.staff.findForLogin(phone);
    const isValid = staff
      ? await this.passwords.verify(password, staff.passwordHash)
      : false;
    if (!staff || !isValid || !staff.isActive) {
      await this.recordFailedLogin(null, staff?.id ?? null, client);
      throw AppException.unauthorized(IDENTITY_MESSAGES.LOGIN_FAILED);
    }
    await this.staff.markLoggedIn(staff.id);
    return {
      id: staff.id,
      fullName: staff.fullName,
      phone: staff.phone,
      role: staff.role,
      tenant: null,
      supportAccessId: null,
    };
  }

  private recordFailedLogin(
    tenantId: string | null,
    userId: string | null,
    client: ClientInfo
  ): Promise<void> {
    return this.audit.recordEvent({
      entityType: AUDIT_ENTITY_SESSION,
      entityId: userId,
      action: AuditAction.LOGIN_FAILED,
      tenantId,
      actorUserId: userId,
      ipAddress: client.ipAddress,
    });
  }

  private async loadSubject(session: AuthSession): Promise<Subject> {
    if (session.tenantId && session.supportAccessId) {
      const support = await this.loadSupportSubject(
        session.tenantId,
        session.subjectId,
        session.supportAccessId
      );
      return support.subject;
    }
    return session.tenantId
      ? this.loadTenantSubject(session.tenantId, session.subjectId)
      : this.loadStaffSubject(session.subjectId);
  }

  /** Staff act as a MANAGER of the tenant while the approval lasts. */
  private async loadSupportSubject(
    tenantId: string,
    staffId: string,
    supportAccessId: string
  ): Promise<{ subject: Subject; endsAt: Date }> {
    const [grant, staff, tenant] = await Promise.all([
      this.supportAccess.findById(supportAccessId),
      this.staff.findById(staffId),
      this.tenants.findAccessById(tenantId),
    ]);
    const isGranted =
      grant?.status === SupportAccessStatus.APPROVED &&
      grant.staffId === staffId &&
      grant.tenantId === tenantId &&
      grant.expiresAt !== null &&
      grant.expiresAt.getTime() > Date.now();
    if (!grant?.expiresAt || !isGranted || !staff?.isActive || !tenant) {
      throw AppException.unauthorized(IDENTITY_MESSAGES.SESSION_EXPIRED);
    }
    return {
      subject: {
        id: staff.id,
        fullName: `${staff.fullName}${IDENTITY_MESSAGES.SUPPORT_NAME_SUFFIX}`,
        phone: staff.phone,
        role: RoleType.MANAGER,
        tenant,
        supportAccessId: grant.id,
      },
      endsAt: grant.expiresAt,
    };
  }

  private async loadTenantSubject(
    tenantId: string,
    userId: string
  ): Promise<Subject> {
    const [tenant, user] = await Promise.all([
      this.tenants.findAccessById(tenantId),
      this.users.findForSession(tenantId, userId),
    ]);
    if (!tenant || !user || !user.isActive) {
      throw AppException.unauthorized(IDENTITY_MESSAGES.SESSION_EXPIRED);
    }
    if (!tenant.isActive) {
      throw AppException.forbidden(IDENTITY_MESSAGES.TENANT_INACTIVE);
    }
    return {
      id: user.id,
      fullName: user.fullName,
      phone: user.phone,
      role: user.role,
      tenant,
      supportAccessId: null,
    };
  }

  private async loadStaffSubject(staffId: string): Promise<Subject> {
    const staff = await this.staff.findById(staffId);
    if (!staff || !staff.isActive) {
      throw AppException.unauthorized(IDENTITY_MESSAGES.SESSION_EXPIRED);
    }
    return {
      id: staff.id,
      fullName: staff.fullName,
      phone: staff.phone,
      role: staff.role,
      tenant: null,
      supportAccessId: null,
    };
  }

  private async openSession(
    subject: Subject,
    client: ClientInfo,
    expiresAt: Date = this.refreshExpiry()
  ): Promise<IssuedTokens> {
    const secret = randomBytes(REFRESH_TOKEN_BYTES).toString('base64url');
    const now = new Date();
    const session = await this.sessions.create({
      subjectId: subject.id,
      tenantId: subject.tenant?.tenantId ?? null,
      supportAccessId: subject.supportAccessId,
      refreshTokenHash: sha256(secret),
      userAgent: client.userAgent,
      ipAddress: client.ipAddress,
      expiresAt,
      lastUsedAt: now,
    });
    return this.issue(subject, session.id, secret);
  }

  private async issue(
    subject: Subject,
    sessionId: string,
    secret: string
  ): Promise<IssuedTokens> {
    const packages: PackageKey[] = subject.tenant?.packages ?? [];
    const accessToken = await this.tokens.sign({
      sub: subject.id,
      tenantId: subject.tenant?.tenantId ?? null,
      role: subject.role,
      packages,
      sessionId,
    });
    return {
      accessToken,
      refreshToken: `${sessionId}${TOKEN_SEPARATOR}${secret}`,
      accessTtlSeconds: this.tokens.ttlSeconds,
      refreshTtlSeconds: this.refreshTtlSeconds,
      profile: this.toProfile(subject),
    };
  }

  private toProfile(subject: Subject): ProfileResponseDto {
    return {
      userId: subject.id,
      fullName: subject.fullName,
      phone: subject.phone,
      role: subject.role,
      tenantId: subject.tenant?.tenantId ?? null,
      tenantName: subject.tenant?.name ?? null,
      packages: subject.tenant?.packages ?? [],
      isPlatformStaff: subject.tenant === null,
      isSupportSession: subject.supportAccessId !== null,
    };
  }

  private refreshExpiry(): Date {
    const MILLISECONDS = 1000;
    return new Date(Date.now() + this.refreshTtlSeconds * MILLISECONDS);
  }
}
