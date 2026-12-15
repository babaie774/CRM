export const EDUCATION_RELATED_TYPE = 'service_case';
export const TITLE_MAX_LENGTH = 200;
export const NAME_MAX_LENGTH = 120;
export const SHORT_TEXT_MAX_LENGTH = 300;
export const TEXT_MAX_LENGTH = 4000;
export const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;
export const MONTH_LENGTH = 7;
export const MAX_PER_MONTH = 60;
export const MAX_PLAN_ITEMS = 120;
export const MAX_REPORT_ENTRIES = 120;
export const MAX_INTAKE_QUESTIONS = 30;
export const MAX_CHECKLIST_ITEMS = 30;
export const MAX_PLAN_TEMPLATES = 50;
export const MAX_MINUTES_PER_DAY = 1440;
export const MAX_TEST_COUNT = 2000;
export const MAX_TARGET_RANK = 1_000_000;
export const MAX_EXAM_LEVEL = 100_000;
export const MAX_EXAM_SCORE = 100;
export const DAYS_IN_WEEK = 7;
export const LAST_DAY_INDEX = 6;
export const DEFAULT_MISSING_REPORT_DAYS = 3;
export const MAX_MISSING_REPORT_DAYS = 30;
export const ALERT_TASK_DUE_HOURS = 4;
export const MS_IN_HOUR = 3_600_000;
export const MS_IN_DAY = 86_400_000;
/** Dashboard look-back for study hours and plan completion (22.12). */
export const PROGRESS_WINDOW_DAYS = 7;
/** Portal silence that marks low engagement (25.27). */
export const PORTAL_IDLE_DAYS = 7;
export const DASHBOARD_LIMIT = 200;
export const PERCENT = 100;
export const HEALTH_START = 100;
export const HEALTH_PENALTY_NO_REPORT = 35;
export const HEALTH_PENALTY_LOW_COMPLETION = 20;
export const HEALTH_PENALTY_CLIENT_CANCELS = 20;
export const HEALTH_PENALTY_PORTAL_IDLE = 15;
export const HEALTH_PENALTY_OPEN_REQUESTS = 10;
export const LOW_COMPLETION_PERCENT = 50;
export const CLIENT_CANCEL_LIMIT = 2;
export const HEALTH_AT_RISK_BELOW = 70;
export const HEALTH_CRITICAL_BELOW = 45;

/** Months of quota history shown on a file. */
export const USAGE_HISTORY_MONTHS = 12;
/** Plans and report days the portal shows. */
export const PORTAL_PLAN_LIMIT = 8;
export const PORTAL_REPORT_DAYS = 30;
export const ALERT_BATCH = 200;
/** Record type of the weekly plan in record threads (25.25). */
export const EDUCATION_THREAD_STUDY_PLAN = 'study_plan';
