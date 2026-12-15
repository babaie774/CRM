import type {
  ImportJobStatus,
  ImportProblemKind,
  ImportSource,
} from '../hooks/types';
import { localized, localizedFunction } from '@/shared/i18n/localized';

export const IMPORT_TEXT = localized({
  TITLE: 'ورود اطلاعات از نرم‌افزار دیگر',
  HINT: 'خروجی اکسل یا CSV دیدار، پیام‌گستر یا هر نرم‌افزار دیگری را بارگذاری کنید. ستون‌ها با نام‌های رایج خودکار جفت می‌شوند و می‌توانید دستی عوضشان کنید. قبل از ورود، ردیف‌های مشکل‌دار را می‌بینید.',
  COLUMNS_NOTE:
    'نام ستون‌های خروجی دیدار و پیام‌گستر بسته به نسخه فرق می‌کند؛ اگر ستونی خودکار جفت نشد، آن را دستی انتخاب کنید.',
  STEP_FILE: '۱. فایل',
  STEP_MAP: '۲. جفت کردن ستون‌ها',
  STEP_CHECK: '۳. بررسی',
  STEP_RUN: '۴. ورود',
  SOURCE: 'نرم‌افزار قبلی',
  TARGET: 'چه اطلاعاتی؟',
  FILE: 'فایل (.xlsx یا .csv)',
  FILE_REQUIRED: 'اول فایل را انتخاب کنید',
  FILE_BAD:
    'این فایل خوانده نشد. فایل .xlsx یا .csv با سطر اول عنوان ستون‌ها بدهید.',
  FILE_EMPTY: 'فایل جز سطر عنوان، ردیفی ندارد.',
  MONEY_UNIT: 'واحد مبلغ‌ها در فایل',
  TOMAN: 'تومان',
  RIAL: 'ریال',
  ALLOW_DUPLICATES: 'ردیف تکراری هم وارد شود (با شماره‌ی موجود)',
  READ_FILE: 'خواندن فایل',
  FIELD: 'فیلد',
  COLUMN: 'ستون فایل',
  NO_COLUMN: '— بدون ستون —',
  REQUIRED: 'لازم',
  SAMPLE: 'نمونه از ردیف اول',
  MAP_MISSING: 'برای همه‌ی فیلدهای لازم ستون انتخاب کنید.',
  UPLOAD: 'بارگذاری و بررسی',
  UPLOADING: 'در حال بارگذاری…',
  BACK: 'برگشت',
  CHECK_TITLE: 'نتیجه‌ی بررسی',
  TOTAL_ROWS: 'ردیف‌های فایل',
  VALID_ROWS: 'آماده‌ی ورود',
  PROBLEM_ROWS: 'مشکل در ردیف‌ها',
  PREVIEW: 'پیش‌نمایش چند ردیف اول',
  PROBLEMS: 'مشکل‌ها',
  ROW: 'ردیف',
  PROBLEM: 'مشکل',
  NO_PROBLEMS: 'مشکلی پیدا نشد.',
  START: 'شروع ورود',
  CANCEL: 'انصراف و حذف',
  RUNNING: 'در حال ورود اطلاعات. این صفحه را نبندید.',
  PAUSED: 'ورود متوقف شد. دوباره ادامه دهید.',
  RESUME: 'ادامه‌ی ورود',
  DONE_TITLE: 'ورود تمام شد',
  CREATED: 'ساخته شد',
  SKIPPED: 'رد شد',
  DOWNLOAD_REPORT: 'دانلود گزارش ردیف‌های ردشده',
  NEW_IMPORT: 'ورود فایل دیگر',
  HISTORY: 'ورودهای قبلی',
  HISTORY_EMPTY: 'هنوز فایلی وارد نشده است.',
  FILE_NAME: 'فایل',
  STATUS: 'وضعیت',
  DATE: 'تاریخ',
  RESULT: 'نتیجه',
  REPORT: 'گزارش',
  REMOVE: 'حذف',
  MANAGERS_ONLY: 'فقط مدیران به ورود اطلاعات دسترسی دارند.',
  REPORT_ROW: 'ردیف',
  REPORT_FIELD: 'فیلد',
  REPORT_REASON: 'دلیل',
});

export const SOURCE_LABELS: Record<ImportSource, string> = localized({
  didar: 'دیدار',
  payamgostar: 'پیام‌گستر',
  excel: 'فایل اکسل خودم',
  other: 'نرم‌افزار دیگر',
});

export const TARGET_LABELS: Record<string, string> = localized({
  contacts: 'مخاطبان',
  leads: 'لیدها',
  deals: 'معاملات',
  invoices: 'فاکتورها و پرداخت‌ها',
  activities: 'سابقه‌ی تماس و یادداشت',
});

export const FIELD_LABELS: Record<string, string> = localized({
  name: 'نام کامل',
  firstName: 'نام',
  lastName: 'نام خانوادگی',
  phone: 'موبایل',
  email: 'ایمیل',
  city: 'شهر',
  address: 'نشانی',
  company: 'شرکت',
  jobTitle: 'سمت',
  nationalId: 'کد ملی',
  birthDate: 'تاریخ تولد',
  source: 'منبع آشنایی',
  tags: 'برچسب‌ها',
  notes: 'یادداشت',
  contactPhone: 'موبایل مخاطب',
  contactName: 'نام مخاطب',
  title: 'عنوان',
  value: 'مبلغ',
  stage: 'مرحله',
  status: 'وضعیت',
  closeDate: 'تاریخ بستن',
  date: 'تاریخ',
  total: 'مبلغ کل',
  paidAmount: 'مبلغ پرداخت‌شده',
  number: 'شماره',
  dueDate: 'سررسید',
  type: 'نوع',
  subject: 'موضوع',
  body: 'توضیحات',
  durationMinutes: 'مدت (دقیقه)',
  topic: 'موضوع درخواست',
  need: 'نیاز',
  budget: 'بودجه',
});

export const PROBLEM_LABELS: Record<ImportProblemKind, string> = localized({
  required: 'خالی است',
  phone: 'شماره‌ی موبایل درست نیست',
  email: 'ایمیل درست نیست',
  number: 'عدد درست نیست',
  date: 'تاریخ درست نیست',
  too_long: 'بیش از حد بلند است',
});

export const SKIP_LABELS: Record<string, string> = localized({
  duplicate: 'تکراری',
  missing_value: 'اطلاعات کافی ندارد',
  not_found: 'پیدا نشد',
  failed: 'ذخیره نشد',
});

export const STATUS_LABELS: Record<ImportJobStatus, string> = localized({
  uploading: 'نیمه‌کاره',
  checked: 'بررسی‌شده',
  running: 'در حال ورود',
  done: 'تمام‌شده',
});

export const RESULT_TEXT = localizedFunction(
  (created: string, skipped: string): string =>
    `${created} ساخته شد، ${skipped} رد شد`
);

export const PROGRESS_TEXT = localizedFunction(
  (done: string, total: string): string => `${done} از ${total} ردیف`
);

export const TOO_MANY_ROWS = localizedFunction(
  (max: string): string => `فایل بیش از ${max} ردیف دارد. آن را چند فایل کنید.`
);
