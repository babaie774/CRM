import { localized } from '@/shared/i18n/localized';
import type {
  AccountingDocumentType,
  AccountingMappingKind,
  AccountingOwner,
  AccountingPreset,
  AccountingSyncStatus,
} from '../hooks/types';
import type { ChipTone } from '@/shared/components/base/Chip';

export const ACCOUNTING_TEXT = localized({
  TITLE: 'اتصال به حسابداری',
  PRESET: 'نرم‌افزار حسابداری آماده',
  PRESET_HINT:
    'برای سپیدار، همکاران سیستم و محک، قالب فایل و کدهای حساب شروع (درآمد، دریافتنی، مالیات، تخفیف و بانک) آماده است. کدهایی که قبلاً نگاشت کرده‌اید دست نمی‌خورد. ستون‌ها را یک بار با نسخه نرم‌افزار خودتان مقایسه کنید.',
  PRESET_FIELD: 'نرم‌افزار',
  PRESET_APPLY: 'اعمال تنظیمات آماده',
  PRESET_CURRENT: (name: string) => `قالب فعلی خروجی: ${name}`,
  PRESET_DONE: (count: string) =>
    `اعمال شد. ${count} کد حساب شروع ذخیره شد.`,
  LOAD_ERROR: 'دریافت اطلاعات حسابداری ممکن نشد',
  CONNECTION: 'تنظیمات اتصال',
  CONNECTION_HINT:
    'فاکتورهای صادرشده، دریافت‌ها و ابطال‌ها به نرم‌افزار حسابداری فرستاده می‌شوند و تسویه‌ها از آن برمی‌گردند.',
  NAME: 'نام اتصال',
  DEFAULT_NAME: 'حسابداری',
  PROVIDER: 'روش اتصال',
  BASE_URL: 'نشانی واسط حسابداری (https)',
  API_TOKEN: 'توکن دسترسی',
  TOKEN_KEPT: 'توکن ذخیره شده است؛ برای تغییر، مقدار تازه بنویسید',
  TOKEN_EMPTY: 'توکنی ذخیره نشده است',
  REMOVE_TOKEN: 'حذف توکن ذخیره‌شده',
  CURRENCY: 'واحد مبلغ در حسابداری',
  ROUNDING: 'گرد کردن مبلغ',
  IS_ACTIVE: 'اتصال فعال است',
  OWNERSHIP: 'مرجع اصلی داده',
  OWNERSHIP_HINT:
    'اگر مرجع، حسابداری باشد، پیش از ارسال باید کد آن در جدول کدها ثبت شده باشد.',
  OWNER_COUNTERPARTY: 'طرف حساب‌ها',
  OWNER_PRODUCT: 'کالا و خدمات',
  OWNER_PAYMENT: 'دریافت‌ها',
  SAVE: 'ذخیره تنظیمات',
  SAVED: 'تنظیمات ذخیره شد',
  OWNER_ONLY: 'فقط مالک حساب می‌تواند تنظیمات را تغییر دهد.',
  NOT_SET: 'هنوز اتصالی تعریف نشده است.',
  ITEMS: 'صف ارسال و دریافت',
  DIRECTION: 'جهت',
  ALL: 'همه',
  OUTBOUND: 'ارسال به حسابداری',
  INBOUND: 'دریافت از حسابداری',
  DOCUMENT: 'سند',
  STATUS: 'وضعیت',
  REFERENCE: 'شماره در حسابداری',
  WHEN: 'زمان',
  RETRY: 'ارسال دوباره',
  RETRY_LABEL: (name: string) => `ارسال دوباره ${name}`,
  MATCH: 'وصل به فاکتور',
  MATCH_LABEL: (name: string) => `وصل ${name} به فاکتور`,
  MATCH_TITLE: 'وصل تسویه به فاکتور',
  MATCH_HINT: 'شماره فاکتوری را که این مبلغ برای آن پرداخت شده بنویسید.',
  INVOICE_NUMBER: 'شماره فاکتور',
  CONFIRM_MATCH: 'ثبت دریافت',
  EMPTY_ITEMS: 'هنوز سندی ارسال یا دریافت نشده است',
  EXCHANGE: 'تبادل فایل و تطبیق',
  EXPORT: 'دریافت فایل اسناد آماده',
  EXPORT_HINT:
    'اسنادی که منتظر خروجی هستند در یک فایل CSV می‌آیند و «خارج‌شده» علامت می‌خورند.',
  IMPORT: 'خواندن فایل تسویه‌ها',
  IMPORT_HINT:
    'ستون‌ها: reference، amount، paid_at و invoice_number یا invoice_ref؛ مبلغ به واحد اتصال.',
  IMPORT_RESULT: (
    applied: string,
    unmatched: string,
    duplicates: string,
    invalid: string
  ) =>
    `${applied} دریافت ثبت شد، ${unmatched} منتظر وصل به فاکتور، ${duplicates} تکراری، ${invalid} ردیف نامعتبر`,
  PULL: 'دریافت تسویه‌ها از حسابداری',
  PULL_QUEUED: 'درخواست دریافت در صف قرار گرفت',
  LAST_PULL: 'آخرین دریافت',
  RECONCILE: 'تطبیق مانده فاکتورها',
  RECONCILE_FILE: 'فایل مانده‌ها (برای اتصال فایلی)',
  RECONCILE_HINT: 'ستون‌ها: balance و invoice_number یا invoice_ref.',
  RECONCILE_RUN: 'تطبیق',
  LAST_RECONCILE: 'آخرین تطبیق',
  RECONCILE_RESULT: (checked: string, matched: string) =>
    `${checked} فاکتور بررسی شد، ${matched} برابر بود`,
  MISMATCHES: 'فاکتورهای نابرابر',
  CRM_BALANCE: 'مانده در سی‌آر‌ام',
  ACCOUNTING_BALANCE: 'مانده در حسابداری',
  DIFFERENCE: 'اختلاف',
  INVOICE: 'فاکتور',
  MAPPINGS: 'جدول کدهای حسابداری',
  MAPPINGS_HINT:
    'کلید «default» برای همه موارد آن نوع به کار می‌رود. برای نرخ مالیات، عدد نرخ را بنویسید (مثل 10).',
  KIND: 'نوع',
  LOCAL_KEY: 'کلید در سی‌آر‌ام',
  EXTERNAL_CODE: 'کد در حسابداری',
  LABEL: 'توضیح',
  ADD_MAPPING: 'افزودن کد',
  DELETE_MAPPING: (code: string) => `حذف کد ${code}`,
  DELETE: 'حذف',
  EMPTY_MAPPINGS: 'هنوز کدی ثبت نشده است',
  NEVER: 'هرگز',
  NONE: '—',
} as const);

export const PROVIDER_LABELS = localized({
  http_json: 'واسط API (ارسال خودکار)',
  file: 'فایل CSV (خروجی و ورودی دستی)',
} as const);

export const CURRENCY_LABELS = localized({
  IRR: 'ریال',
  IRT: 'تومان',
} as const);

export const ROUNDING_LABELS = localized({
  half_up: 'به نزدیک‌ترین عدد',
  down: 'به پایین',
  up: 'به بالا',
} as const);

export const OWNER_LABELS: Record<AccountingOwner, string> = localized({
  crm: 'سی‌آر‌ام',
  accounting: 'نرم‌افزار حسابداری',
});

export const DOCUMENT_LABELS: Record<AccountingDocumentType, string> =
  localized({
    invoice: 'فاکتور فروش',
    credit_note: 'ابطال فاکتور',
    receipt: 'رسید دریافت',
    settlement: 'تسویه',
  });

export const MAPPING_KIND_LABELS: Record<AccountingMappingKind, string> =
  localized({
    counterparty: 'طرف حساب',
    product: 'کالا یا خدمت',
    revenue_account: 'حساب درآمد',
    cost_center: 'مرکز هزینه',
    tax_code: 'کد مالیات',
    ledger_account: 'حساب دفتر کل',
  });

export const PRESET_LABELS: Record<AccountingPreset, string> = localized({
  generic: 'عمومی (ستون‌های انگلیسی)',
  sepidar: 'سپیدار',
  hamkaran: 'همکاران سیستم',
  mahak: 'محک',
});

export const PRESET_HINTS: Record<AccountingPreset, string> = localized({
  generic:
    'فایل با ستون‌های انگلیسی؛ برای واسط یا نرم‌افزاری که خودتان ستون‌هایش را تنظیم می‌کنید.',
  sepidar:
    'یک ردیف برای هر قلم فاکتور با عنوان‌های فارسی و تاریخ شمسی، برای ورود فاکتور فروش از اکسل.',
  hamkaran:
    'سند حسابداری تراز: بدهکار و بستانکار هر فاکتور، برگشت و دریافت، با تاریخ شمسی.',
  mahak:
    'یک ردیف برای هر قلم فاکتور با عنوان‌های فارسی، تلفن طرف حساب و تاریخ شمسی.',
});

export const SYNC_STATUS_LABELS: Record<AccountingSyncStatus, string> =
  localized({
    pending: 'در صف ارسال',
    sent: 'ارسال شد',
    awaiting_export: 'منتظر خروجی فایل',
    exported: 'در فایل خارج شد',
    failed: 'ناموفق',
    applied: 'دریافت ثبت شد',
    unmatched: 'منتظر وصل به فاکتور',
    ignored: 'نیازی به ارسال نبود',
  });

export const SYNC_STATUS_TONES: Record<AccountingSyncStatus, ChipTone> = {
  pending: 'info',
  sent: 'good',
  awaiting_export: 'warn',
  exported: 'good',
  failed: 'bad',
  applied: 'good',
  unmatched: 'warn',
  ignored: 'neutral',
};

export const SYNC_STATUS_ORDER: AccountingSyncStatus[] = [
  'failed',
  'unmatched',
  'awaiting_export',
  'pending',
  'sent',
  'exported',
  'applied',
  'ignored',
];

export const NAME_MAX_LENGTH = 100;
export const URL_MAX_LENGTH = 300;
export const TOKEN_MAX_LENGTH = 500;
export const CODE_MAX_LENGTH = 80;
export const LABEL_MAX_LENGTH = 200;
