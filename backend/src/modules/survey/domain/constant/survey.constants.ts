/** What a survey follows (20.11). */
export enum SurveyTrigger {
  INVOICE_PAID = 'invoice_paid',
  VISIT_CLOSED = 'visit_closed',
  TICKET_CLOSED = 'ticket_closed',
  APPOINTMENT_ATTENDED = 'appointment_attended',
}

export const SURVEY_SCORE_MIN = 1;
export const SURVEY_SCORE_MAX = 5;
export const SURVEY_COMMENT_MAX_LENGTH = 1000;
export const SURVEY_TEXT_MAX_LENGTH = 300;
export const SURVEY_TOKEN_BYTES = 18;
export const SURVEY_TOKEN_MAX_LENGTH = 40;
export const SURVEY_LINK_PATH = '/s';
export const SURVEY_LINK_PLACEHOLDER = '{link}';
/** Rows found per business and run; the next run picks up the rest. */
export const SURVEY_SCAN_LIMIT = 200;
/** The first scan of a business looks back this far, not to the start. */
export const SURVEY_FIRST_SCAN_HOURS = 24;
export const SURVEY_RELATED_TYPE = 'survey';
