import { apiGet } from '../http/request';
import { useTenantQuery } from '../shared/tenant-query';

export interface ReportFigure {
  current: number;
  previous: number;
  changePercent: number | null;
}

export interface SalesReport {
  from: string;
  to: string;
  days: number;
  newContacts: ReportFigure;
  qualifiedContacts: ReportFigure;
  ordersConfirmed: ReportFigure;
  ordersAmount: ReportFigure;
  invoicesIssued: ReportFigure;
  invoicedAmount: ReportFigure;
  collectedAmount: ReportFigure;
  dealsOpened: ReportFigure | null;
  dealsWon: ReportFigure | null;
  dealsWonAmount: ReportFigure | null;
}

export interface CallTotals {
  total: number;
  inbound: number;
  outbound: number;
  unreached: number;
  totalMinutes: number;
}

export interface CallReport {
  from: string;
  to: string;
  totals: CallTotals;
  previousTotals: CallTotals;
  byUser: (CallTotals & { userId: string; userName: string | null })[];
  byOutcome: { outcome: string | null; count: number }[];
}

/** Dates are YYYY-MM-DD, both ends included. */
export interface ReportRange {
  from: string;
  to: string;
  /** A branch or unit; empty means the whole organization. */
  unitId?: string;
}

const REPORTS_AREA = 'reports';

export const useSalesReportQuery = (range: ReportRange, isEnabled: boolean) =>
  useTenantQuery([REPORTS_AREA, 'sales', range, isEnabled], () =>
    isEnabled
      ? apiGet<SalesReport>('/reports/sales', { ...range })
      : Promise.resolve(null)
  );

export const useCallReportQuery = (range: ReportRange) =>
  useTenantQuery([REPORTS_AREA, 'calls', range], () =>
    apiGet<CallReport>('/reports/calls', { ...range })
  );
