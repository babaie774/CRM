import {
  LEAD_CLOSED_STATUSES,
  LEAD_NAME_MIN_LENGTH,
  LEAD_VALID_PHONE,
} from '../constant';
import { LeadHistoryKind, LeadStatus } from '../enum';

/** Missing name or a phone that cannot be called: someone checks it first (02.11). */
export const needsReview = (name: string | null, phone: string): boolean =>
  (name?.trim().length ?? 0) < LEAD_NAME_MIN_LENGTH ||
  !LEAD_VALID_PHONE.test(phone);

export const isClosedStatus = (status: LeadStatus): boolean =>
  LEAD_CLOSED_STATUSES.includes(status);

/** Leaving a closed state is a reopening and needs a note (05.12-style). */
export const isReopening = (from: LeadStatus, to: LeadStatus): boolean =>
  isClosedStatus(from) && !isClosedStatus(to);

/** A person's score wins over the rules score (04.07, 04.08). */
export const effectiveScore = (
  manualScore: number | null,
  autoScore: number
): number => manualScore ?? autoScore;

/** History rows whose from/to values are user ids, not statuses. */
export const isAssignmentHistory = (kind: LeadHistoryKind): boolean =>
  kind === LeadHistoryKind.ASSIGNED || kind === LeadHistoryKind.RECLAIMED;
