import { localized } from '@/shared/i18n/localized';
import type {
  FilterOp,
  ReportMeasure,
  ReportSource,
  ScheduleFrequency,
} from '@/api';

export const BUILDER_TEXT = localized({
  TITLE: 'گزارش‌های سفارشی',
  HINT: 'گزارش خودتان را بدون برنامه‌نویسی بسازید: منبع، ستون‌ها و شرط‌ها را انتخاب کنید، ذخیره کنید و در صورت نیاز برای همکاران زمان‌بندی کنید.',
  NEW: 'گزارش تازه',
  EDIT_TITLE: 'ویرایش گزارش',
  NEW_TITLE: 'ساخت گزارش',
  METRICS: 'تعریف شاخص‌ها',
  EMPTY: 'هنوز گزارشی نساخته‌اید',
  LOAD_ERROR: 'گزارش‌ها دریافت نشد',
  NOT_FOUND: 'این گزارش پیدا نشد',
  NAME: 'نام',
  DESCRIPTION: 'توضیح',
  SOURCE: 'منبع داده',
  COLUMNS: 'ستون‌ها',
  FILTERS: 'شرط‌ها',
  ADD_FILTER: 'افزودن شرط',
  REMOVE: 'حذف',
  FIELD: 'فیلد',
  OP: 'شرط',
  VALUE: 'مقدار',
  GROUP_BY: 'دسته‌بندی بر اساس',
  NO_GROUP: 'بدون دسته‌بندی (فهرست ردیف‌ها)',
  MEASURE: 'محاسبه',
  MEASURE_FIELD: 'فیلد محاسبه',
  SCHEDULE: 'ارسال زمان‌بندی‌شده',
  FREQUENCY: 'هر چند وقت',
  RECIPIENTS: 'گیرندگان',
  SCHEDULE_HINT:
    'گیرندگان در زمان مقرر اعلان «گزارش آماده است» با لینک همین گزارش می‌گیرند.',
  PREVIEW: 'پیش‌نمایش',
  SAVE: 'ذخیره گزارش',
  RUN: 'اجرا',
  EDIT: 'ویرایش',
  DELETE: 'حذف',
  DELETE_TITLE: 'حذف گزارش',
  DELETE_MESSAGE: (name: string) => `گزارش «${name}» حذف می‌شود.`,
  EXPORT_EXCEL: 'خروجی اکسل',
  EXPORT_CSV: 'خروجی CSV',
  PRINT: 'چاپ یا PDF',
  TRUNCATED: (limit: string) =>
    `فقط ${limit} ردیف اول نشان داده می‌شود؛ شرط‌ها را دقیق‌تر کنید.`,
  ROWS: (count: string) => `${count} ردیف`,
  NO_ROWS: 'ردیفی با این شرط‌ها نیست',
  LAST_SENT: 'آخرین ارسال',
  UPDATED: 'به‌روزرسانی',
  ACTIONS: 'کارها',
  YES: 'بله',
  NO: 'خیر',
  NONE: '—',
  PICK_COLUMNS: 'دست‌کم یک ستون انتخاب کنید',
  DAYS_HINT: 'تعداد روز',
  BACK: 'بازگشت به گزارش‌ها',
  METRICS_HINT:
    'هر شاخص دقیقاً می‌گوید چه چیزی شمرده می‌شود؛ مثلاً «تماس مؤثر» = تماس‌هایی با نتیجه‌ی پاسخ داد و مدت بیشتر از ۲ دقیقه.',
  NEW_METRIC: 'شاخص تازه',
  METRIC_EMPTY: 'هنوز شاخصی تعریف نشده',
  DATE_FIELD: 'فیلد تاریخ (برای بازه)',
  FROM: 'از',
  TO: 'تا',
  VALUE_NOW: 'مقدار در بازه',
  DEFINITION: 'تعریف',
  WHERE: 'که',
  AND: 'و',
} as const);

export const SOURCE_LABELS: Record<ReportSource, string> = localized({
  contacts: 'مخاطبان',
  invoices: 'فاکتورها',
  activities: 'تماس‌ها و سوابق',
  tickets: 'تیکت‌ها',
  tasks: 'وظایف',
  deals: 'معاملات',
  leads: 'لیدها',
});

export const FIELD_LABELS: Record<string, string> = localized({
  name: 'نام',
  type: 'نوع',
  phone: 'تلفن',
  city: 'شهر',
  source: 'منبع',
  lifecycleStage: 'مرحله',
  tags: 'برچسب‌ها',
  owner: 'مسئول',
  lastActivityAt: 'آخرین تماس',
  createdAt: 'تاریخ ثبت',
  number: 'شماره',
  kind: 'نوع سند',
  status: 'وضعیت',
  total: 'مبلغ کل',
  paidTotal: 'پرداخت‌شده',
  discountTotal: 'تخفیف',
  issueDate: 'تاریخ صدور',
  dueDate: 'سررسید',
  direction: 'جهت',
  outcome: 'نتیجه',
  subject: 'موضوع',
  durationMinutes: 'مدت (دقیقه)',
  occurredAt: 'زمان',
  priority: 'اولویت',
  channel: 'کانال',
  satisfactionScore: 'امتیاز رضایت',
  assignee: 'مسئول',
  resolvedAt: 'زمان حل',
  title: 'عنوان',
  dueAt: 'مهلت',
  completedAt: 'زمان انجام',
  value: 'ارزش',
  probability: 'احتمال',
  lostReason: 'دلیل از دست رفتن',
  expectedCloseDate: 'تاریخ بستن پیش‌بینی‌شده',
  closedAt: 'تاریخ بسته شدن',
  quality: 'کیفیت',
  budget: 'بودجه',
  count: 'تعداد',
  sum: 'جمع',
  avg: 'میانگین',
});

export const OP_LABELS: Record<FilterOp, string> = localized({
  eq: 'برابر',
  neq: 'نابرابر',
  contains: 'شامل',
  gt: 'بیشتر از',
  gte: 'دست‌کم',
  lt: 'کمتر از',
  lte: 'حداکثر',
  last_days: 'در چند روز اخیر',
  empty: 'خالی',
  not_empty: 'پر',
  has: 'دارای برچسب',
});

export const MEASURE_LABELS: Record<ReportMeasure, string> = localized({
  count: 'تعداد',
  sum: 'جمع',
  avg: 'میانگین',
});

export const FREQUENCY_LABELS: Record<ScheduleFrequency, string> = localized({
  none: 'بدون ارسال',
  daily: 'روزانه',
  weekly: 'هفتگی',
  monthly: 'ماهانه',
});

/** Ops that need no value. */
export const VALUELESS_OPS: FilterOp[] = ['empty', 'not_empty'];
export const ROW_LIMIT = 5000;

/** Field kinds a sum or an average can use. */
export const NUMERIC_KINDS: string[] = ['number', 'money'];

const PRIORITIES = {
  low: 'کم',
  normal: 'عادی',
  high: 'زیاد',
  urgent: 'فوری',
};

/** Words for stored codes, per source and field, so a table never shows raw codes. */
export const VALUE_LABELS: Partial<
  Record<ReportSource, Record<string, Record<string, string>>>
> = localized({
  contacts: {
    type: { person: 'شخص', organization: 'سازمان' },
    lifecycleStage: {
      lead: 'سرنخ',
      prospect: 'مشتری بالقوه',
      customer: 'مشتری',
      inactive: 'غیرفعال',
    },
  },
  invoices: {
    kind: { invoice: 'فاکتور', quote: 'پیش‌فاکتور' },
    status: {
      draft: 'پیش‌نویس',
      sent: 'ارسال‌شده',
      accepted: 'پذیرفته',
      rejected: 'ردشده',
      expired: 'منقضی',
      converted: 'تبدیل‌شده',
      revised: 'نسخه قدیمی',
      issued: 'صادرشده',
      partially_paid: 'بخشی پرداخت‌شده',
      paid: 'پرداخت‌شده',
      cancelled: 'لغوشده',
    },
  },
  activities: {
    type: {
      note: 'یادداشت',
      call: 'تماس تلفنی',
      meeting: 'جلسه',
      sms: 'پیامک',
      email: 'ایمیل',
    },
  },
  tickets: {
    status: {
      open: 'باز',
      in_progress: 'در حال انجام',
      waiting_customer: 'منتظر مشتری',
      resolved: 'حل‌شده',
      closed: 'بسته',
    },
    priority: PRIORITIES,
    channel: {
      phone: 'تلفن',
      sms: 'پیامک',
      email: 'ایمیل',
      in_person: 'حضوری',
      portal: 'پورتال',
      other: 'دیگر',
    },
  },
  tasks: {
    status: { open: 'باز', done: 'انجام‌شده', cancelled: 'لغوشده' },
    priority: PRIORITIES,
  },
  deals: {
    status: { open: 'باز', won: 'برنده', lost: 'از دست رفته' },
  },
  leads: {
    status: {
      new: 'تازه',
      awaiting_call: 'در انتظار تماس',
      responded: 'پاسخ‌داده',
      needs_review: 'نیازمند بررسی',
      invalid: 'نامعتبر',
      converted: 'مشتری شد',
      lost: 'منصرف شد',
    },
    channel: {
      manual: 'ثبت دستی',
      form: 'فرم سایت',
      api: 'اتصال نرم‌افزاری',
      call: 'تماس تلفنی',
      chat: 'گفت‌وگو و پیام‌رسان',
    },
  },
});
