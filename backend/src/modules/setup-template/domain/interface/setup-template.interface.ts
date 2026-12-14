import { TenantStorePort } from '@modules/base/repository/domain/interface';

export type SetupStorePort = TenantStorePort;
export const SETUP_STORE_PORT = Symbol('SETUP_STORE_PORT');

/** Counts behind the getting-started checklist, for the request's tenant. */
export interface StartCounts {
  users: number;
  /** Contacts that are not samples. */
  contacts: number;
  sms: number;
  /** Invoices, appointments and clinic visits together. */
  sales: number;
}

export interface StartCountsRepositoryPort {
  counts(sampleContactIds: string[]): Promise<StartCounts>;
}
export const START_COUNTS_REPOSITORY_TOKEN = Symbol(
  'START_COUNTS_REPOSITORY_TOKEN'
);
