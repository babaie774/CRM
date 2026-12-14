import { LeadStatus } from '../enum';

export const LEAD_AUDIT_ENTITY = 'lead';
export const LEAD_RELATED_TYPE = 'lead';
export const LEAD_TEXT_MAX_LENGTH = 60;
export const LEAD_NOTE_MAX_LENGTH = 300;
export const LEAD_NEED_MAX_LENGTH = 2000;
export const LEAD_NAME_MAX_LENGTH = 160;
export const LEAD_PHONE_MAX_LENGTH = 20;
export const LEAD_EMAIL_MAX_LENGTH = 160;
export const LEAD_MAX_INTERESTS = 20;
export const LEAD_MAX_OBJECTIONS = 10;
export const LEAD_SCORE_MIN = -1000;
export const LEAD_SCORE_MAX = 1000;
export const LEAD_MAX_BUDGET = 1_000_000_000_000;
export const LEAD_UTM_VALUE_MAX_LENGTH = 300;
export const LEAD_HISTORY_LIMIT = 200;
export const LEAD_REASON_LABEL_MAX_LENGTH = 80;
export const LEAD_MAX_REASONS = 50;
/** Rows one background pass changes. */
export const LEAD_BATCH_SIZE = 200;
/** A name this short or missing sends the lead to review (02.11). */
export const LEAD_NAME_MIN_LENGTH = 2;
/** Mobile 09xxxxxxxxx or a city line 0xx xxxxxxxx after normalising. */
export const LEAD_VALID_PHONE = /^0\d{10}$/;

/** Still being worked on: counts toward an expert's active leads (03.06). */
export const LEAD_OPEN_STATUSES: LeadStatus[] = [
  LeadStatus.NEW,
  LeadStatus.AWAITING_CALL,
  LeadStatus.RESPONDED,
  LeadStatus.NEEDS_REVIEW,
];

/** Not answered yet: a lead in these can be reclaimed (03.07). */
export const LEAD_WAITING_STATUSES: LeadStatus[] = [
  LeadStatus.NEW,
  LeadStatus.AWAITING_CALL,
];

export const LEAD_CLOSED_STATUSES: LeadStatus[] = [
  LeadStatus.CONVERTED,
  LeadStatus.LOST,
  LeadStatus.INVALID,
];
