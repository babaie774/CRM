import { localized } from '@/shared/i18n/localized';
import type { ChipTone } from '@/shared/components/base/Chip';

import type {
  CaseEventKind,
  CaseStatus,
  CaseTier,
  CaseType,
  ChangeRequestStatus,
  GoalStatus,
  HealthLevel,
  HealthReason,
  PlanItemStatus,
  PlanStatus,
  ServiceKind,
  ServiceStatus,
} from '../hooks/types';

export const EDU_PATHS = {
  BOARD: '/education',
  CASES: '/education/cases',
  PLANS: '/education/plans',
  REPORTS: '/education/reports',
  SETTINGS: '/settings/education',
  caseOf: (id: string) => `/education/cases/${id}`,
  studentOf: (contactId: string) => `/education/students/${contactId}`,
  planOf: (id: string) => `/education/plans/${id}`,
};

export const WEEK_DAYS = localized([
  'شنبه',
  'یکشنبه',
  'دوشنبه',
  'سه‌شنبه',
  'چهارشنبه',
  'پنجشنبه',
  'جمعه',
]);

export const CASE_TYPE_LABELS: Record<CaseType, string> = localized({
  education: 'مشاوره تحصیلی',
  workshop: 'کارگاه',
  periodic: 'دوره‌ای',
});

export const CASE_STATUS_LABELS: Record<CaseStatus, string> = localized({
  active: 'فعال',
  suspended: 'تعلیق',
  closed: 'بسته',
});

export const CASE_STATUS_TONES: Record<CaseStatus, ChipTone> = {
  active: 'good',
  suspended: 'warn',
  closed: 'neutral',
};

export const TIER_LABELS: Record<CaseTier, string> = localized({
  standard: 'عادی',
  vip: 'ویژه',
});

export const EVENT_LABELS: Record<CaseEventKind, string> = localized({
  created: 'ساخت پرونده',
  team_changed: 'تغییر تیم',
  suspended: 'تعلیق',
  resumed: 'ادامه خدمت',
  renewed: 'تمدید',
  tier_changed: 'تغییر سطح',
  closed: 'بستن پرونده',
  checklist: 'چک‌لیست',
});

export const SERVICE_KIND_LABELS: Record<ServiceKind, string> = localized({
  session: 'جلسه',
  follow_up: 'پیگیری',
});

export const SERVICE_STATUS_LABELS: Record<ServiceStatus, string> = localized({
  delivered: 'انجام شد',
  cancelled_by_center: 'لغو از طرف مرکز',
  cancelled_by_client: 'لغو از طرف خانواده',
  compensation: 'جبرانی',
});

export const SERVICE_STATUS_TONES: Record<ServiceStatus, ChipTone> = {
  delivered: 'good',
  cancelled_by_center: 'bad',
  cancelled_by_client: 'warn',
  compensation: 'info',
};

export const GOAL_STATUS_LABELS: Record<GoalStatus, string> = localized({
  open: 'در جریان',
  achieved: 'رسید',
  missed: 'نرسید',
});

export const GOAL_STATUS_TONES: Record<GoalStatus, ChipTone> = {
  open: 'info',
  achieved: 'good',
  missed: 'bad',
};

export const PLAN_STATUS_LABELS: Record<PlanStatus, string> = localized({
  draft: 'پیش‌نویس',
  in_review: 'در انتظار بازبینی',
  published: 'منتشر شده',
  superseded: 'نسخه قدیمی',
});

export const PLAN_STATUS_TONES: Record<PlanStatus, ChipTone> = {
  draft: 'neutral',
  in_review: 'warn',
  published: 'good',
  superseded: 'neutral',
};

export const ITEM_STATUS_LABELS: Record<PlanItemStatus, string> = localized({
  done: 'کامل',
  partial: 'ناقص',
  missed: 'انجام نشد',
});

export const REQUEST_STATUS_LABELS: Record<ChangeRequestStatus, string> =
  localized({
    open: 'باز',
    done: 'انجام شد',
    rejected: 'رد شد',
  });

export const HEALTH_LABELS: Record<HealthLevel, string> = localized({
  good: 'خوب',
  at_risk: 'نیازمند توجه',
  critical: 'بحرانی',
});

export const HEALTH_TONES: Record<HealthLevel, ChipTone> = {
  good: 'good',
  at_risk: 'warn',
  critical: 'bad',
};

export const HEALTH_REASON_LABELS: Record<HealthReason, string> = localized({
  no_report: 'گزارش روزانه نیامده',
  low_completion: 'برنامه کم اجرا شده',
  client_cancels: 'لغو پشت سر هم از طرف خانواده',
  portal_idle: 'پورتال را باز نکرده',
  open_requests: 'درخواست تغییر بی‌پاسخ',
});

export const toOptions = (labels: Record<string, string>) =>
  Object.entries(labels).map(([value, label]) => ({ value, label }));

export const EDU_TEXT = localized({
  NO_VALUE: '—',
  ALL: 'همه',
  SAVE: 'ذخیره',
  CANCEL: 'انصراف',
  EDIT: 'ویرایش',
  DELETE: 'حذف',
  ADD: 'افزودن',
  ACTIONS: 'کار',
  NOTE: 'توضیح',
  SAVED: 'ذخیره شد.',
  MINUTES: 'دقیقه',
  PERCENT: (value: string) => `${value}٪`,

  BOARD_TITLE: 'داشبورد آموزش',
  BOARD_LOAD_ERROR: 'داشبورد دریافت نشد. دوباره تلاش کنید.',
  BOARD_EMPTY: 'هنوز پرونده فعالی نیست.',
  BOARD_CAPTION: 'وضعیت دانش‌آموزان',
  STUDENT: 'دانش‌آموز',
  COUNSELOR: 'مشاور',
  HEALTH: 'وضعیت',
  COMPLETION: 'اجرای برنامه',
  STUDY_WEEK: 'مطالعه این هفته',
  LAST_WEEK: (value: string) => `هفته قبل ${value} دقیقه`,
  LAST_REPORT: 'آخرین گزارش',
  SESSIONS_USED: 'جلسه‌های این ماه',
  OF: (used: string, promised: string) => `${used} از ${promised}`,
  CRITICAL_COUNT: 'دانش‌آموز بحرانی',
  AT_RISK_COUNT: 'نیازمند توجه',
  ACTIVE_COUNT: 'پرونده فعال',
  CRITICAL_NOTE: 'از همه پرونده‌های فعال',
  COMMITMENTS: 'گزارش تعهدات',
  COMMITMENTS_HINT:
    'جلسه و پیگیری قول‌داده‌شده در برابر انجام‌شده، در بازه انتخاب‌شده.',
  FROM: 'از تاریخ',
  TO: 'تا تاریخ',
  CASE: 'پرونده',
  SESSIONS: 'جلسه',
  FOLLOW_UPS: 'پیگیری',
  KEPT: 'عمل به تعهد',

  CASES_TITLE: 'پرونده‌های خدمت',
  CASES_LOAD_ERROR: 'پرونده‌ها دریافت نشد. دوباره تلاش کنید.',
  CASES_EMPTY: 'پرونده‌ای پیدا نشد.',
  NEW_CASE: 'پرونده جدید',
  STATUS: 'وضعیت',
  TYPE: 'نوع خدمت',
  TIER: 'سطح',
  TITLE: 'عنوان',
  CONTACT: 'مخاطب',
  NO_CONTACT: 'مخاطبی پیدا نشد.',
  START: 'شروع',
  END: 'پایان',
  PER_MONTH: 'سهم ماهانه',
  QUOTA: (sessions: string, followUps: string) =>
    `${sessions} جلسه و ${followUps} پیگیری در ماه`,
  OPEN: 'باز کردن',
  ASSISTANT: 'دستیار',
  SUPERVISOR: 'سرپرست',
  NONE: 'ندارد',
  SESSIONS_PER_MONTH: 'جلسه در ماه',
  FOLLOW_UPS_PER_MONTH: 'پیگیری در ماه',
  CREATE: 'ساخت پرونده',
  INTAKE: 'پرسش‌های پذیرش',

  CASE_LOAD_ERROR: 'پرونده دریافت نشد.',
  TEAM: 'تیم پرونده',
  STUDENT_RECORD: 'پرونده دانش‌آموز',
  TRANSFER: 'تغییر تیم',
  SUSPEND: 'تعلیق',
  RESUME: 'ادامه خدمت',
  RENEW: 'تمدید',
  CHANGE_TIER: 'تغییر سطح',
  CLOSE: 'بستن پرونده',
  UNTIL: 'تا تاریخ',
  NEW_END: 'پایان تازه',
  REASON: 'دلیل',
  SUSPENDED_UNTIL: (date: string) => `در تعلیق تا ${date}`,
  CLOSED_BECAUSE: (reason: string) => `بسته شد: ${reason}`,
  SERVICES: 'خدمات ارائه‌شده',
  ADD_SERVICE: 'ثبت خدمت',
  SERVICES_EMPTY: 'هنوز خدمتی ثبت نشده.',
  KIND: 'نوع',
  DATE: 'تاریخ',
  BY: 'ثبت‌کننده',
  COMPENSATES: 'جبران کدام لغو',
  USAGE: 'مصرف سهم ماهانه',
  MONTH: 'ماه',
  PROMISED: 'تعهد',
  USED: 'انجام‌شده',
  REMAINING: 'مانده',
  EXPIRED: 'سوخت',
  GOALS: 'هدف‌های ماهانه',
  ADD_GOAL: 'هدف تازه',
  GOALS_EMPTY: 'هدفی ثبت نشده.',
  GOAL: 'هدف',
  OWNER: 'مسئول',
  GOAL_ACTIONS: 'کارهای لازم',
  GOAL_RESULT: 'نتیجه',
  CHECKLIST: 'چک‌لیست دستیار',
  CHECKLIST_SAVE: 'ثبت چک‌لیست',
  CHECKLIST_EMPTY: 'در تنظیمات آموزش چک‌لیستی تعریف نشده.',
  HISTORY: 'تاریخچه پرونده',
  HISTORY_EMPTY: 'رویدادی نیست.',

  RECORD_TITLE: 'پرونده دانش‌آموز',
  PROFILE: 'مشخصات تحصیلی',
  GRADE: 'پایه',
  FIELD: 'رشته',
  SCHOOL: 'مدرسه',
  TARGET_EXAM: 'آزمون هدف',
  TARGET_RANK: 'رتبه هدف',
  EXAMS: 'نتایج آزمون‌ها',
  EXAMS_EMPTY: 'آزمونی ثبت نشده.',
  ADD_EXAM: 'ثبت آزمون',
  EXAM_NAME: 'نام آزمون',
  SCORE: 'درصد',
  LEVEL: 'تراز',
  EXAM_DELETE: 'این آزمون حذف شود؟',
  GUARDIANS: 'والدین و دسترسی پورتال',
  GUARDIANS_EMPTY: 'والدی وصل نشده.',
  ADD_GUARDIAN: 'وصل کردن والد',
  PARENT: 'والد',
  CAN_PLANS: 'برنامه مطالعه',
  CAN_REPORTS: 'گزارش روزانه',
  CAN_PROGRESS: 'گزارش پیشرفت',
  CAN_SERVICES: 'خدمات و سهم',
  REMOVE_GUARDIAN: 'دسترسی این والد برداشته شود؟',
  PROGRESS: 'گزارش‌های پیشرفت برای والدین',
  PROGRESS_EMPTY: 'گزارشی نوشته نشده.',
  ADD_PROGRESS: 'گزارش تازه',
  SUMMARY: 'خلاصه',
  RECOMMENDATIONS: 'پیشنهادها',
  IS_PUBLISHED: 'در پورتال نشان داده شود',
  PUBLISHED: 'منتشر شده',
  UNPUBLISHED: 'پیش‌نویس',
  RECORD_PLANS: 'برنامه‌های این دانش‌آموز',
  RECORD_REPORTS: 'گزارش‌های روزانه',

  PLANS_TITLE: 'برنامه‌های مطالعه',
  PLANS_LOAD_ERROR: 'برنامه‌ها دریافت نشد.',
  PLANS_EMPTY: 'برنامه‌ای پیدا نشد.',
  NEW_PLAN: 'برنامه تازه',
  WEEK_START: 'شروع هفته (شنبه)',
  VERSION: 'نسخه',
  VERSION_OF: (value: string) => `نسخه ${value}`,
  SEEN: 'دیده شد',
  ACKED: 'تأیید شد',
  NOT_SEEN: 'هنوز دیده نشده',
  REQUESTS: 'درخواست‌های تغییر برنامه',
  REQUESTS_EMPTY: 'درخواست بازی نیست.',
  ANSWER: 'پاسخ',
  SEND_ANSWER: 'ثبت پاسخ',
  DONE: 'انجام شد',
  REJECT: 'رد',

  PLAN_LOAD_ERROR: 'برنامه دریافت نشد.',
  ITEMS: 'ردیف‌های برنامه',
  DAY: 'روز',
  SUBJECT: 'درس',
  ACTIVITY: 'کار',
  ADD_ITEM: 'ردیف تازه',
  REMOVE_ITEM: 'حذف ردیف',
  TEMPLATE: 'از الگو',
  NO_TEMPLATE: 'بدون الگو',
  SAVE_DRAFT: 'ذخیره پیش‌نویس',
  SUBMIT: 'فرستادن برای بازبینی',
  PUBLISH: 'انتشار',
  PUBLISH_AT: 'انتشار در زمان',
  PUBLISH_AT_HINT: 'خالی بماند تا همین الان منتشر شود.',
  NEW_VERSION: 'نسخه تازه',
  APPROVE: 'تأیید و انتشار',
  RETURN: 'برگرداندن',
  REVIEW: 'بازبینی سرپرست',
  REVIEW_NOTE: 'یادداشت بازبینی',
  TOTAL_MINUTES: (value: string) => `جمع ${value} دقیقه در هفته`,
  PUBLISH_SCHEDULED: (date: string) => `انتشار در ${date}`,

  REPORTS_TITLE: 'گزارش‌های روزانه',
  REPORTS_LOAD_ERROR: 'گزارش‌ها دریافت نشد.',
  REPORTS_EMPTY: 'گزارشی پیدا نشد.',
  NO_FEEDBACK_ONLY: 'فقط بدون بازخورد',
  STUDY: 'مطالعه',
  TESTS: 'تست',
  CORRECT_OF: (correct: string, total: string) => `${correct} درست از ${total}`,
  FEEDBACK: 'بازخورد مشاور',
  GIVE_FEEDBACK: 'نوشتن بازخورد',
  DELAY: 'دلیل عقب‌ماندن',
  AUTHOR_STAFF: 'ثبت‌شده توسط مرکز',

  SETTINGS_TITLE: 'تنظیمات آموزش',
  SETTINGS_LOAD_ERROR: 'تنظیمات دریافت نشد.',
  MISSING_DAYS: 'هشدار نبود گزارش بعد از (روز)',
  REVIEW_REQUIRED: 'برنامه پیش از انتشار بازبینی شود',
  CHECKLIST_ITEMS: 'ردیف‌های چک‌لیست دستیار (هر خط یک ردیف)',
  INTAKE_OF: (type: string) => `پرسش‌های پذیرش ${type} (هر خط یک پرسش)`,
  TEMPLATES: 'الگوهای برنامه',
  TEMPLATE_NAME: 'نام الگو',
  ADD_TEMPLATE: 'الگوی تازه',
  REMOVE_TEMPLATE: 'حذف الگو',
} as const);
