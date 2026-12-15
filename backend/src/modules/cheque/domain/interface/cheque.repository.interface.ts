import {
  Page,
  PageRequest,
  TenantStorePort,
} from '@modules/base/repository/domain/interface';

import { Cheque } from '../entity';
import { ChequeDirection, ChequeStatus } from '../enum';

export type ChequeStorePort = TenantStorePort;
export const CHEQUE_STORE_PORT = Symbol('CHEQUE_STORE_PORT');

export interface ChequeFilter {
  direction?: ChequeDirection;
  status?: ChequeStatus;
  contactId?: string;
  /** Sayad or serial number prefix, or part of the party or bank name. */
  search?: string;
  dueFrom?: string;
  dueTo?: string;
}

export interface ChequeTotals {
  direction: ChequeDirection;
  /** open = pending or deposited; overdue and dueSoon are open ones. */
  bucket: 'open' | 'overdue' | 'due_soon' | 'bounced';
  count: number;
  amount: number;
}

export interface ChequeRepositoryPort {
  findPage(filter: ChequeFilter, page: PageRequest): Promise<Page<Cheque>>;
  totals(today: string, soonUntil: string): Promise<ChequeTotals[]>;
}
export const CHEQUE_REPOSITORY_TOKEN = Symbol('CHEQUE_REPOSITORY_TOKEN');

/** The worker's reads, across every business. */
export interface ChequeJobRepositoryPort {
  /** Every tenant: open cheques due on or before the date, not reminded yet. */
  findDueForReminder(dueOnOrBefore: string, limit: number): Promise<Cheque[]>;
  markReminderSent(ids: string[], at: Date): Promise<void>;
}
export const CHEQUE_JOB_REPOSITORY_TOKEN = Symbol(
  'CHEQUE_JOB_REPOSITORY_TOKEN'
);
