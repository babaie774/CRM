import { Period } from '@modules/base/core/domain/util';

export interface SalesFigures {
  newContacts: number;
  /** New contacts of the period that are now prospect or customer. */
  qualifiedContacts: number;
  ordersConfirmed: number;
  ordersAmount: number;
  invoicesIssued: number;
  invoicedAmount: number;
  collectedAmount: number;
}

export interface DealFigures {
  dealsOpened: number;
  dealsWon: number;
  dealsWonAmount: number;
}

/** Owners whose rows count; null means every owner in the tenant. */
export type OwnerFilter = string[] | null;

export interface CallFilter {
  ownerUserId?: string;
  owners: OwnerFilter;
}

export interface CallTotals {
  total: number;
  inbound: number;
  outbound: number;
  unreached: number;
  totalMinutes: number;
}

export interface CallsByUser extends CallTotals {
  userId: string;
}

export interface CallsByOutcome {
  outcome: string | null;
  count: number;
}

/**
 * Read-only reporting queries over several modules' core tables. Every
 * query filters by the request tenant; nothing here writes.
 */
export interface ReportRepositoryPort {
  salesFigures(period: Period, owners: OwnerFilter): Promise<SalesFigures>;
  /** Marketing add-on tables; call only when the tenant has the package. */
  dealFigures(period: Period, owners: OwnerFilter): Promise<DealFigures>;
  callTotals(period: Period, filter: CallFilter): Promise<CallTotals>;
  callsByUser(period: Period, filter: CallFilter): Promise<CallsByUser[]>;
  callsByOutcome(period: Period, filter: CallFilter): Promise<CallsByOutcome[]>;
}

export const REPORT_REPOSITORY_TOKEN = Symbol('REPORT_REPOSITORY_TOKEN');
