import { TenantStorePort } from '@modules/base/repository/domain/interface';
import { Page, PageRequest } from '@modules/base/repository/domain/interface';

import { PortalAccount, PortalSession } from '../entity';
import { PortalAccountStatus } from '../enum';

/** The signed-in customer, set by the portal guard. */
export interface PortalActor {
  accountId: string;
  tenantId: string;
  contactId: string;
  sessionId: string;
}

export interface PortalTokenPayload {
  sub: string;
  tenantId: string;
  contactId: string;
  sid: string;
}

export interface PortalAccountFilter {
  status?: PortalAccountStatus;
  contactId?: string;
}

/** Tenant-scoped: staff requests, and auth steps run for a known tenant. */
export interface PortalAccountRepositoryPort {
  findPage(
    filter: PortalAccountFilter,
    page: PageRequest
  ): Promise<Page<PortalAccount>>;
  findById(id: string): Promise<PortalAccount | null>;
  findByContact(contactId: string): Promise<PortalAccount | null>;
  /** With the password and reset hashes. */
  findByPhoneWithSecrets(phone: string): Promise<PortalAccount | null>;
  findByIdWithSecrets(id: string): Promise<PortalAccount | null>;
  create(values: Partial<PortalAccount>): Promise<PortalAccount>;
  update(id: string, values: Partial<PortalAccount>): Promise<void>;
}

/** Cross-tenant: an invite link names no tenant, the token finds it. */
export interface PortalInviteLookupPort {
  findByInviteHash(hash: string): Promise<PortalAccount | null>;
}

export interface PortalSessionRepositoryPort {
  create(values: Partial<PortalSession>): Promise<PortalSession>;
  /** Any tenant: the session id comes from a signed token or cookie. */
  findActive(id: string): Promise<PortalSession | null>;
  findActiveForAccount(accountId: string): Promise<PortalSession[]>;
  rotate(id: string, refreshTokenHash: string, expiresAt: Date): Promise<void>;
  revoke(id: string, accountId: string): Promise<boolean>;
  revokeAll(accountId: string, exceptId?: string): Promise<void>;
  /** Last portal use per contact of this tenant (25.27). */
  lastUsedByContacts(contactIds: string[]): Promise<Map<string, Date>>;
}

export const PORTAL_ACCOUNT_REPOSITORY_TOKEN = Symbol(
  'PORTAL_ACCOUNT_REPOSITORY_TOKEN'
);
export const PORTAL_INVITE_LOOKUP_TOKEN = Symbol('PORTAL_INVITE_LOOKUP_TOKEN');
export const PORTAL_SESSION_REPOSITORY_TOKEN = Symbol(
  'PORTAL_SESSION_REPOSITORY_TOKEN'
);

export type PortalNoticeStorePort = TenantStorePort;
export const PORTAL_NOTICE_STORE_PORT = Symbol('PORTAL_NOTICE_STORE_PORT');
