import { TenantStorePort } from '@modules/base/repository/domain/interface';

import { LeadSource, LeadSourceCredentials } from '../entity';

export type LeadSourceStorePort = TenantStorePort;
export const LEAD_SOURCE_STORE_PORT = Symbol('LEAD_SOURCE_STORE_PORT');

export interface LeadSourceRepositoryPort {
  /** Any business: the public webhook knows only the token. */
  findByToken(token: string): Promise<LeadSource | null>;
  findCredentials(sourceId: string): Promise<LeadSourceCredentials>;
  saveCredentials(
    sourceId: string,
    credentials: LeadSourceCredentials
  ): Promise<void>;
  /** Adds to the count and stamps the time, in one update. */
  markReceived(
    sourceId: string,
    created: number,
    error: string | null
  ): Promise<void>;
}
export const LEAD_SOURCE_REPOSITORY_TOKEN = Symbol(
  'LEAD_SOURCE_REPOSITORY_TOKEN'
);

export type MetaLeadResult =
  | { lead: Record<string, unknown>; error: null }
  | { lead: null; error: string };

/** Reads one lead ad answer from Meta's Graph API. */
export interface MetaLeadGatewayPort {
  fetchLead(
    leadgenId: string,
    pageAccessToken: string
  ): Promise<MetaLeadResult>;
}
export const META_LEAD_GATEWAY_PORT = Symbol('META_LEAD_GATEWAY_PORT');
