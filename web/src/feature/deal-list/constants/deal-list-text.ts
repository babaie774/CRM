import { localized } from '@/shared/i18n/localized';
import type { DealSortField, DealStatus } from '../hooks/types';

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
