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
