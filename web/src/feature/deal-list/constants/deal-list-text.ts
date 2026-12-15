import { localized } from '@/shared/i18n/localized';
import type {
  DealHistoryAction,
  DealSortField,
  DealStatus,
} from '../hooks/types';

export const DEAL_LIST_TEXT = localized({
  TITLE: 'فهرست معاملات',
  BOARD: 'نمای ستونی',
  SEARCH: 'جست‌وجو در عنوان',
  PIPELINE: 'قیف',
  STATUS: 'وضعیت',
  ALL: 'همه',
  STALE_ONLY: 'فقط معامله‌های بدون اقدام',
  SORT: 'مرتب‌سازی',
  EMPTY: 'معامله‌ای با این فیلترها پیدا نشد.',
  LOAD_ERROR: 'فهرست معاملات دریافت نشد. دوباره تلاش کنید.',
  STALE: 'بدون اقدام',
  NO_VALUE: '—',
  DEAL: 'معامله',
  CONTACT: 'مخاطب',
  STAGE: 'مرحله',
  VALUE: 'مبلغ',
  PROBABILITY: 'احتمال',
  CLOSE_DATE: 'بستن احتمالی',
  DAYS_IN_STAGE: 'روز در مرحله',
  OWNER: 'کارشناس',
  DAYS: (count: string) => `${count} روز`,
  PERCENT: (value: string) => `${value}٪`,
} as const);

export const DEAL_STATUS_LABELS: Record<DealStatus, string> = localized({
  open: 'باز',
  won: 'برنده',
  lost: 'از دست رفته',
});

export const DEAL_STATUS_TONES = {
  open: 'info',
  won: 'good',
  lost: 'bad',
} as const;

/** Sort options as field and direction joined by a colon. */
export const SORT_LABELS: Record<`${DealSortField}:${'ASC' | 'DESC'}`, string> =
  localized({
    'createdAt:DESC': 'جدیدترین',
    'createdAt:ASC': 'قدیمی‌ترین',
    'value:DESC': 'بیشترین مبلغ',
    'value:ASC': 'کمترین مبلغ',
    'expectedCloseDate:ASC': 'نزدیک‌ترین تاریخ بستن',
    'expectedCloseDate:DESC': 'دورترین تاریخ بستن',
    'stageEnteredAt:ASC': 'طولانی‌ترین ماندن در مرحله',
    'stageEnteredAt:DESC': 'کوتاه‌ترین ماندن در مرحله',
    'title:ASC': 'عنوان (الف تا ی)',
    'title:DESC': 'عنوان (ی تا الف)',
  });

export const DEAL_PATHS = {
  list: '/deals',
  board: '/pipeline',
  create: '/deals/new',
  one: (id: string) => `/deals/${id}`,
  contact: (id: string) => `/contacts/${id}`,
};

/** The detail page and the full create and edit form (05.06–05.13). */
export const DEAL_TEXT = localized({
  NEW: 'معامله جدید',
  NOT_FOUND: 'این معامله پیدا نشد.',
  DETAILS: 'جزئیات معامله',
  EDIT: 'ویرایش',
  CLOSE_EDIT: 'بستن ویرایش',
  DELETE: 'حذف معامله',
  DELETE_CONFIRM:
    'این معامله به سطل بازیافت می‌رود و از قیف و گزارش‌ها برداشته می‌شود.',
  TITLE_FIELD: 'عنوان معامله',
  CONTACT_EMPTY: 'مخاطبی پیدا نشد.',
  PIPELINE_FIELD: 'قیف',
  PIPELINE_DEFAULT: 'قیف پیش‌فرض',
  STAGE_FIELD: 'مرحله',
  STAGE_DEFAULT: 'مرحله اول قیف',
  VALUE_FIELD: 'مبلغ (تومان)',
  PROBABILITY_FIELD: 'احتمال موفقیت (درصد)',
  PROBABILITY_HINT: 'خالی بگذارید تا احتمال مرحله به کار برود.',
  CLOSE_DATE_FIELD: 'تاریخ احتمالی بستن',
  COMPETITORS_FIELD: 'رقبا',
  COMPETITORS_HINT: 'نام رقبا را با ویرگول جدا کنید.',
  NOTES_FIELD: 'یادداشت',
  OWNER_FIELD: 'کارشناس مسئول',
  OWNER_SELF: 'خودم',
  SAVE: 'ذخیره معامله',
  WEIGHTED: 'مبلغ وزنی',
  STAGE_SINCE: 'در این مرحله از',
  CREATED_AT: 'ثبت',
  CLOSED_AT: 'بسته شده در',
  LOST_REASON: 'دلیل از دست رفتن',
  COMPETITORS: 'رقبا',
  NOTES: 'یادداشت',
  NONE: '—',
  CLOSE_PANEL: 'بستن معامله',
  WIN: 'برنده شد',
  LOSE: 'از دست رفت',
  LOSE_REASON: 'دلیل از دست رفتن',
  CONFIRM_LOSE: 'ثبت از دست رفتن',
  REOPEN_PANEL: 'بازگشایی معامله',
  REOPEN_REASON: 'دلیل بازگشایی',
  REOPEN_STAGE: 'بازگشت به مرحله',
  REOPEN: 'بازگشایی',
  TO_ORDER: 'ساخت سفارش',
  HISTORY: 'مسیر معامله در مراحل',
  HISTORY_EMPTY: 'هنوز رویدادی ثبت نشده است.',
  HISTORY_STAGE: (from: string, to: string) => `${from} ← ${to}`,
  HISTORY_DAYS: (days: string) => `${days} روز در مرحله قبل`,
  OPEN_LINK: 'باز کردن',
  OWNER_FILTER: 'کارشناس',
  CLOSE_FROM: 'بستن از تاریخ',
  CLOSE_TO: 'بستن تا تاریخ',
} as const);

export const HISTORY_ACTION_LABELS: Record<DealHistoryAction, string> =
  localized({
    created: 'ثبت معامله',
    moved: 'جابه‌جایی مرحله',
    won: 'برنده شد',
    lost: 'از دست رفت',
    reopened: 'بازگشایی',
  });
