import {
  CLIENT_CANCEL_LIMIT,
  HEALTH_AT_RISK_BELOW,
  HEALTH_CRITICAL_BELOW,
  HEALTH_PENALTY_CLIENT_CANCELS,
  HEALTH_PENALTY_LOW_COMPLETION,
  HEALTH_PENALTY_NO_REPORT,
  HEALTH_PENALTY_OPEN_REQUESTS,
  HEALTH_PENALTY_PORTAL_IDLE,
  HEALTH_START,
  LOW_COMPLETION_PERCENT,
  MONTH_LENGTH,
  MS_IN_DAY,
  PERCENT,
} from '../constant/education.constants';
import { HealthLevel, PlanItemStatus, ServiceStatus } from '../enum';
import { ReportEntry } from '../interface/education.types';

const SATURDAY = 6;
const MONTHS_IN_YEAR = 12;
const HALF = 0.5;
const YEAR_LENGTH = 4;
const MONTH_START = 5;

/** YYYY-MM-DD of a date in UTC. */
export const toDay = (at: Date): string => at.toISOString().slice(0, 10);

export const addDays = (day: string, days: number): string =>
  toDay(new Date(Date.parse(`${day}T00:00:00Z`) + days * MS_IN_DAY));

export const daysBetween = (from: string, to: string): number =>
  Math.round(
    (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) /
      MS_IN_DAY
  );

export const isSaturday = (day: string): boolean =>
  new Date(`${day}T00:00:00Z`).getUTCDay() === SATURDAY;

export const monthOf = (day: string): string => day.slice(0, MONTH_LENGTH);

/** Every YYYY-MM from the month of `from` to the month of `to`, inclusive. */
export function monthsBetween(from: string, to: string): string[] {
  const months: string[] = [];
  let year = Number(from.slice(0, YEAR_LENGTH));
  let month = Number(from.slice(MONTH_START, MONTH_LENGTH));
  const last = monthOf(to);
  for (;;) {
    const current = `${year}-${String(month).padStart(2, '0')}`;
    if (current > last) return months;
    months.push(current);
    month += 1;
    if (month > MONTHS_IN_YEAR) {
      month = 1;
      year += 1;
    }
  }
}

/** Whether a service takes one from the month's quota (19.06, 19.10). */
export const isCountedService = (status: ServiceStatus): boolean =>
  status !== ServiceStatus.CANCELLED_BY_CENTER;

/** Whether a service was actually given (19.13). */
export const isGivenService = (status: ServiceStatus): boolean =>
  status === ServiceStatus.DELIVERED || status === ServiceStatus.COMPENSATION;

/** Plan done share: done counts 1, partial half, over the items due (22.12). */
export function planCompletion(dueItems: number, entries: ReportEntry[]) {
  if (dueItems <= 0) return null;
  const points = entries.reduce(
    (sum, entry) =>
      sum +
      (entry.status === PlanItemStatus.DONE
        ? 1
        : entry.status === PlanItemStatus.PARTIAL
          ? HALF
          : 0),
    0
  );
  return Math.min(PERCENT, Math.round((points / dueItems) * PERCENT));
}

export interface HealthFacts {
  daysSinceReport: number | null;
  missingReportDays: number;
  completion: number | null;
  clientCancelsThisMonth: number;
  daysSincePortal: number | null;
  portalIdleDays: number;
  openRequests: number;
}

export type HealthReason =
  | 'no_report'
  | 'low_completion'
  | 'client_cancels'
  | 'portal_idle'
  | 'open_requests';

/** Relationship health from absence, low effort and complaints (25.20). */
export function healthOf(facts: HealthFacts) {
  const checks: [HealthReason, boolean, number][] = [
    [
      'no_report',
      facts.daysSinceReport === null ||
        facts.daysSinceReport >= facts.missingReportDays,
      HEALTH_PENALTY_NO_REPORT,
    ],
    [
      'low_completion',
      facts.completion !== null && facts.completion < LOW_COMPLETION_PERCENT,
      HEALTH_PENALTY_LOW_COMPLETION,
    ],
    [
      'client_cancels',
      facts.clientCancelsThisMonth >= CLIENT_CANCEL_LIMIT,
      HEALTH_PENALTY_CLIENT_CANCELS,
    ],
    [
      'portal_idle',
      facts.daysSincePortal === null ||
        facts.daysSincePortal >= facts.portalIdleDays,
      HEALTH_PENALTY_PORTAL_IDLE,
    ],
    ['open_requests', facts.openRequests > 0, HEALTH_PENALTY_OPEN_REQUESTS],
  ];
  const hits = checks.filter(([, isHit]) => isHit);
  const score = Math.max(
    0,
    hits.reduce((value, [, , penalty]) => value - penalty, HEALTH_START)
  );
  const level =
    score < HEALTH_CRITICAL_BELOW
      ? HealthLevel.CRITICAL
      : score < HEALTH_AT_RISK_BELOW
        ? HealthLevel.AT_RISK
        : HealthLevel.GOOD;
  return { score, level, reasons: hits.map(([reason]) => reason) };
}
