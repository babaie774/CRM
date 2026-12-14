export const LEAD_FORM_NAME_MAX_LENGTH = 120;
export const LEAD_FORM_TITLE_MAX_LENGTH = 160;
export const LEAD_FORM_TEXT_MAX_LENGTH = 1000;
export const LEAD_FORM_SOURCE_MAX_LENGTH = 60;
export const LEAD_FORM_MAX_COUNT = 50;
export const LEAD_FORM_TOKEN_BYTES = 18;
export const LEAD_FORM_TOKEN_PATTERN = /^[A-Za-z0-9_-]{16,64}$/;
export const LEAD_FORM_DEFAULT_SOURCE = 'website';
/** A person needs at least this long to fill the form (02.12). */
export const LEAD_FORM_MIN_FILL_MS = 3000;
/** Submissions from one address per form within the window (02.12). */
export const LEAD_FORM_IP_LIMIT = 5;
export const LEAD_FORM_IP_WINDOW_MS = 10 * 60 * 1000;
export const LEAD_FORM_FIELD_MAX_LENGTH = 160;
export const LEAD_FORM_NEED_MAX_LENGTH = 2000;
/** Window of the accepted/refused counts on the form list. */
export const LEAD_FORM_STATS_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;

/** A sales meeting a visitor books from a form (25.05). */
export const BOOKING_MIN_MINUTES = 15;
export const BOOKING_MAX_MINUTES = 180;
export const BOOKING_MAX_DAYS = 30;
export const BOOKING_MAX_USERS = 20;
export const BOOKING_MAX_SLOTS = 300;
/** A slot must start at least this long from now. */
export const BOOKING_LEAD_MS = 3_600_000;
export const BOOKING_TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
/** Iran has kept one offset all year since 2022. */
export const TEHRAN_OFFSET_MINUTES = 210;
export const DRAFT_TOKEN_BYTES = 24;
export const DRAFT_TOKEN_PATTERN = /^[A-Za-z0-9_-]{24,64}$/;
export const MS_IN_MINUTE = 60_000;
export const MS_IN_DAY = 86_400_000;
export const MINUTES_IN_HOUR = 60;
