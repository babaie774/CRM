import { localized } from '@/shared/i18n/localized';
import type { ChipTone } from '@/shared/components/base/Chip';

import type { BankRecordStatus, CallListKind } from '../hooks/types';

export const CALL_BANK_PATHS = {
  queue: '/call-bank',
  lists: '/call-bank/lists',
  team: '/call-bank/team',
  listOf: (id: string) => `/call-bank/lists/${id}`,
  leadOf: (id: string) => `/leads/${id}`,
};

export const KIND_LABELS: Record<CallListKind, string> = localized({
  raw: 'خام',
  warm: 'گرم',
  customer: 'مشتریان',
});

export const KIND_HINTS: Record<CallListKind, string> = localized({
  raw: 'شماره‌های ناشناس؛ پیش از ارسال به فروش فیلدهای الزامی پر شود',
  warm: 'آشنا با کسب‌وکار؛ بدون بررسی به فروش می‌رود',
  customer: 'مشتریان فعلی، برای پیگیری یا فروش دوباره',
});

export const STATUS_LABELS: Record<BankRecordStatus, string> = localized({
  pool: 'در مخزن',
  active: 'در صف تماس',
  called: 'تماس گرفته شد',
  closed: 'بسته',
  sales: 'ارسال به فروش',
  dnc: 'منع تماس',
});

export const STATUS_TONES: Record<BankRecordStatus, ChipTone> = {
  pool: 'neutral',
  active: 'info',
  called: 'warn',
  closed: 'neutral',
  sales: 'good',
  dnc: 'bad',
};

export type CodeEffect = 'none' | 'retry' | 'close' | 'sales' | 'dnc';

export const EFFECT_LABELS: Record<CodeEffect, string> = localized({
  none: 'فقط ثبت',
  retry: 'تماس دوباره بعد از چند ساعت',
  close: 'بستن رکورد',
  sales: 'ارسال به فروش',
  dnc: 'منع تماس دائمی',
});

export const CALL_BANK_TEXT = localized({
  NO_VALUE: '—',
  SEPARATOR: '، ',
  // queue
  QUEUE_TITLE: 'بانک تماس',
  LIST_PICK: 'فهرست تماس',
  ALL_LISTS: 'همه فهرست‌ها',
  NEXT: 'تماس بعدی',
  QUEUE_EMPTY: 'فعلاً شماره‌ای برای تماس نمانده است. بعداً دوباره سر بزنید.',
  QUEUE_HINT:
    'با «تماس بعدی» یک شماره برای شما قفل می‌شود و همکاران آن را نمی‌بینند.',
  LOCKED_UNTIL: 'قفل برای شما تا',
  CALL: 'تماس',
  PHONE: 'شماره',
  NAME: 'نام',
  CITY: 'شهر',
  PARENT_PHONE: 'شماره ولی',
  ROUND: 'دور',
  ATTEMPTS: 'تعداد تماس',
  RESULT: 'نتیجه تماس',
  RESULT_PICK: 'نتیجه را انتخاب کنید',
  NOTE: 'یادداشت',
  SAVE_RESULT: 'ثبت نتیجه',
  RELEASE: 'رها کردن بدون تماس',
  HISTORY: 'تماس‌های قبلی',
  HISTORY_EMPTY: 'هنوز با این شماره تماسی ثبت نشده است.',
  RESULT_SAVED: 'نتیجه ثبت شد.',
  LEAD_MADE: 'لید ساخته شد',
  TASK_MADE: 'کار پیگیری ساخته شد.',
  OPEN_LEAD: 'دیدن لید',
  NOT_MINE: 'این رکورد دست همکار دیگری است.',
  HELD_FROM_OTHER:
    'این شماره از فهرست دیگری هنوز دست شماست؛ اول نتیجه‌اش را ثبت کنید یا رهایش کنید.',
  LOAD_ERROR: 'بارگذاری نشد. دوباره تلاش کنید.',
  // lists
  LISTS_TITLE: 'فهرست‌های تماس',
  NEW_LIST: 'فهرست تازه',
  EDIT_LIST: 'ویرایش فهرست',
  LISTS_EMPTY: 'هنوز فهرست تماسی نساخته‌اید.',
  SHOW_ARCHIVED: 'نمایش بایگانی‌شده‌ها',
  LIST_NAME: 'نام فهرست',
  KIND: 'نوع فهرست',
  LOCK_MINUTES: 'مدت قفل هر شماره (دقیقه)',
  ASSIGN_TO_CALLER: 'لید ساخته‌شده به همان تماس‌گیرنده برسد',
  ARCHIVED: 'بایگانی شود',
  ARCHIVED_CHIP: 'بایگانی',
  FIELDS: 'فیلدهای فهرست',
  FIELDS_HINT: 'اطلاعاتی که تماس‌گیرنده هنگام تماس پر می‌کند.',
  FIELD_LABEL: 'عنوان فیلد',
  REQUIRED: 'الزامی برای فروش',
  ADD_FIELD: 'افزودن فیلد',
  CODES: 'کدهای نتیجه',
  CODES_HINT:
    'فهرست تازه با کدهای پیش‌فرض ساخته می‌شود؛ بعد از ساخت آن‌ها را ویرایش کنید.',
  CODE_LABEL: 'عنوان نتیجه',
  CODE_EFFECT: 'اثر',
  RETRY_HOURS: 'بعد از (ساعت)',
  TASK_DAYS: 'کار پیگیری بعد از (روز)',
  ADD_CODE: 'افزودن نتیجه',
  REMOVE: 'حذف',
  SAVE: 'ذخیره',
  EDIT: 'ویرایش',
  OPEN: 'باز کردن',
  ACTIONS: 'کارها',
  CREATED: 'ساخته شده',
  // list page
  STAT_POOL: 'در مخزن',
  STAT_ACTIVE: 'در صف تماس',
  STAT_NOT_CALLED: 'در صف و هنوز تماس نگرفته',
  STAT_EVER: 'حداقل یک بار تماس گرفته شد',
  STAT_SALES: 'ارسال به فروش',
  STAT_CLOSED: 'بسته یا منع تماس',
  OF_TOTAL: 'از کل',
  ROWS: 'رکورد',
  IMPORT: 'ورود از فایل',
  IMPORT_HINT:
    'فایل CSV با سطر عنوان. ستون‌ها را به فیلدها وصل کنید؛ شماره‌های تکراری، نامعتبر و منع تماس کنار گذاشته می‌شوند.',
  FILE: 'فایل CSV',
  COLUMN_FOR: 'ستون',
  NO_COLUMN: 'هیچ‌کدام',
  START_IMPORT: 'شروع ورود',
  IMPORTING: 'در حال ارسال',
  IMPORT_DONE: 'ورود تمام شد',
  INSERTED: 'اضافه شد',
  DUPLICATES: 'تکراری',
  INVALID: 'شماره نامعتبر',
  BLOCKED: 'در فهرست منع تماس',
  FILE_ROWS: 'سطر در فایل',
  FILE_EMPTY: 'فایل سطری ندارد یا خوانده نشد.',
  PHONE_REQUIRED: 'ستون شماره را انتخاب کنید.',
  ACTIVATE: 'فرستادن به صف تماس',
  ACTIVATE_COUNT: 'چند رکورد از مخزن',
  ACTIVATED: 'رکورد به صف رفت',
  RECHARGE: 'شروع دور تازه',
  RECHARGE_CONFIRM:
    'رکوردهایی که تماس گرفته شده‌اند ولی بسته نشده‌اند دوباره به صف برمی‌گردند. ادامه می‌دهید؟',
  RECHARGED: 'رکورد دوباره به صف برگشت',
  CONFIRM_TITLE: 'تأیید',
  RECORDS: 'رکوردها',
  STATUS: 'وضعیت',
  ALL_STATUSES: 'همه وضعیت‌ها',
  SEARCH: 'جستجوی شماره یا نام',
  RECORDS_EMPTY: 'رکوردی با این فیلتر پیدا نشد.',
  LAST_CALL: 'آخرین تماس',
  NEXT_CALL: 'تماس بعدی',
  HOLDER: 'دست',
  REOPEN: 'بازگرداندن به صف',
  // team
  TEAM_TITLE: 'جابه‌جایی و منع تماس',
  HANDOVER: 'انتقال کار همکار',
  HANDOVER_HINT:
    'وقتی همکاری می‌رود یا غایب است، لیدهای باز، کارهای باز و شماره‌های قفل‌شده‌اش منتقل می‌شوند.',
  FROM_USER: 'از همکار',
  TO_USER: 'به همکار',
  TEAM_QUEUE: 'صف تیم (بدون مسئول)',
  PICK_USER: 'همکار را انتخاب کنید',
  DO_HANDOVER: 'انتقال',
  HANDOVER_DONE: 'منتقل شد',
  LEADS: 'لید',
  TASKS: 'کار',
  LOCKS: 'شماره قفل‌شده',
  DNC: 'فهرست منع تماس',
  DNC_EMPTY: 'شماره‌ای در فهرست منع تماس نیست.',
  REASON: 'دلیل',
  DATE: 'تاریخ',
} as const);
