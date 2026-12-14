import { AuditAction } from '@modules/base/audit/domain/enum';
import { AuditService } from '@modules/base/audit/use-case/service';
import { ENVIRONMENT_CONFIG_KEY } from '@modules/base/core/domain/constant';
import { Environment } from '@modules/base/core/domain/interface';
import { normalizePhone } from '@modules/base/core/domain/util';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { Page } from '@modules/base/repository/domain/interface';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  CONTACT_REFERENCE_PORT,
  ContactReferencePort,
} from '@modules/contact/use-case/port';

import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import {
  PORTAL_AUDIT_ENTITY,
  PORTAL_INVITE_PATH,
  PORTAL_INVITE_TTL_HOURS,
  PORTAL_LINK_PLACEHOLDER,
  PORTAL_MESSAGES,
  PORTAL_SMS,
} from '../../domain/constant';
import { PortalAccount } from '../../domain/entity';
import { PortalAccountStatus } from '../../domain/enum';
import {
  PORTAL_ACCOUNT_REPOSITORY_TOKEN,
  PORTAL_SESSION_REPOSITORY_TOKEN,
  PortalAccountRepositoryPort,
  PortalSessionRepositoryPort,
} from '../../domain/interface';
import { randomToken, sha256Hex } from '../../domain/util';
import {
  PortalAccountQueryRequestDto,
  PortalAccountResponseDto,
  PortalInviteResponseDto,
  PortalSessionResponseDto,
} from '../dto';

import { PortalAuthService } from './portal-auth.service';

const MS_IN_HOUR = 3_600_000;

/** Staff side of the portal (21.02): invite a contact, resend, close, open, sessions. */
@Injectable()
export class PortalAccountService {
  private readonly webUrl: string;

  constructor(
    @Inject(PORTAL_ACCOUNT_REPOSITORY_TOKEN)
    private readonly accounts: PortalAccountRepositoryPort,
    @Inject(PORTAL_SESSION_REPOSITORY_TOKEN)
    private readonly sessions: PortalSessionRepositoryPort,
    @Inject(CONTACT_REFERENCE_PORT)
    private readonly contacts: ContactReferencePort,
    private readonly auth: PortalAuthService,
    private readonly audit: AuditService,
    private readonly context: RequestContextService,
    config: ConfigService
  ) {
    this.webUrl = config
      .getOrThrow<Environment>(ENVIRONMENT_CONFIG_KEY)
      .app.webUrl.replace(/\/+$/, '');
  }

  async findPage(
    query: PortalAccountQueryRequestDto
  ): Promise<Page<PortalAccountResponseDto>> {
    const page = await this.accounts.findPage(
      { status: query.status, contactId: query.contactId },
      query.toPageRequest()
    );
    return { ...page, items: await this.toResponses(page.items) };
  }

  async invite(contactId: string): Promise<PortalInviteResponseDto> {
    const contact = await this.contacts.findMessagingInfo(contactId);
    if (!contact)
      throw AppException.notFound(PORTAL_MESSAGES.CONTACT_NOT_FOUND);
    if (!contact.phone) {
      throw AppException.badRequest(PORTAL_MESSAGES.CONTACT_NO_PHONE);
    }
    if (await this.accounts.findByContact(contactId)) {
      throw AppException.badRequest(PORTAL_MESSAGES.ACCOUNT_EXISTS);
    }
    const phone = normalizePhone(contact.phone);
    if (await this.accounts.findByPhoneWithSecrets(phone)) {
      throw AppException.badRequest(PORTAL_MESSAGES.PHONE_TAKEN);
    }
    const account = await this.accounts.create({
      contactId,
      phone,
      status: PortalAccountStatus.INVITED,
      invitedByUserId: this.context.getUserId(),
    });
    await this.audit.recordEvent({
      entityType: PORTAL_AUDIT_ENTITY,
      entityId: account.id,
      action: AuditAction.CREATE,
    });
    return this.sendInvite(account);
  }

  /** A new link; the old one stops working. Only before the first login. */
  async resendInvite(id: string): Promise<PortalInviteResponseDto> {
    const account = await this.getById(id);
    if (account.status !== PortalAccountStatus.INVITED) {
      throw AppException.badRequest(PORTAL_MESSAGES.ACCOUNT_EXISTS);
    }
    return this.sendInvite(account);
  }

  /** Disabling also closes every session at once. */
  async setDisabled(
    id: string,
    isDisabled: boolean
  ): Promise<PortalAccountResponseDto> {
    const account = await this.accounts.findByIdWithSecrets(id);
    if (!account)
      throw AppException.notFound(PORTAL_MESSAGES.ACCOUNT_NOT_FOUND);
    const status = isDisabled
      ? PortalAccountStatus.DISABLED
      : account.passwordHash
        ? PortalAccountStatus.ACTIVE
        : PortalAccountStatus.INVITED;
    await this.accounts.update(id, { status });
    if (isDisabled) await this.sessions.revokeAll(id);
    await this.audit.recordEvent({
      entityType: PORTAL_AUDIT_ENTITY,
      entityId: id,
      action: AuditAction.UPDATE,
    });
    return this.toResponse(await this.getById(id));
  }

  async listSessions(id: string): Promise<PortalSessionResponseDto[]> {
    await this.getById(id);
    const sessions = await this.sessions.findActiveForAccount(id);
    return sessions.map(session =>
      PortalSessionResponseDto.fromEntity(session, null)
    );
  }

  async revokeSessions(id: string): Promise<void> {
    await this.getById(id);
    await this.sessions.revokeAll(id);
  }

  private async sendInvite(
    account: PortalAccount
  ): Promise<PortalInviteResponseDto> {
    const token = randomToken();
    const inviteExpiresAt = new Date(
      Date.now() + PORTAL_INVITE_TTL_HOURS * MS_IN_HOUR
    );
    await this.accounts.update(account.id, {
      inviteTokenHash: sha256Hex(token),
      inviteExpiresAt,
    });
    const inviteUrl = `${this.webUrl}${PORTAL_INVITE_PATH}${token}`;
    await this.auth.sendSms(
      account.phone,
      PORTAL_SMS.INVITE.replace(PORTAL_LINK_PLACEHOLDER, inviteUrl)
    );
    return {
      account: await this.toResponse({ ...account, inviteExpiresAt }),
      inviteUrl,
    };
  }

  private async getById(id: string): Promise<PortalAccount> {
    const account = await this.accounts.findById(id);
    if (!account)
      throw AppException.notFound(PORTAL_MESSAGES.ACCOUNT_NOT_FOUND);
    return account;
  }

  private async toResponse(
    account: PortalAccount
  ): Promise<PortalAccountResponseDto> {
    const [response] = await this.toResponses([account]);
    return response;
  }

  private async toResponses(
    accounts: PortalAccount[]
  ): Promise<PortalAccountResponseDto[]> {
    const names = await this.contacts.findNames(
      accounts.map(account => account.contactId)
    );
    return accounts.map(account =>
      PortalAccountResponseDto.fromEntity(
        account,
        names.get(account.contactId) ?? null
      )
    );
  }
}
