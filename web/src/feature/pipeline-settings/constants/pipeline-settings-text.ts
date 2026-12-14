import { localized } from '@/shared/i18n/localized';
import type { DealRequiredField } from '../hooks/types';

export const PIPELINE_SETTINGS_TEXT = localized({
  TITLE: 'قیف‌ها و مراحل فروش',
  HINT: 'برای هر مرحله احتمال موفقیت، مهلت بدون اقدام و فیلدهای لازم را تعیین کنید.',
  LIST: 'قیف‌های فروش',
  EMPTY: 'هنوز قیفی ساخته نشده است.',
  LOAD_ERROR: 'قیف‌ها دریافت نشد. دوباره تلاش کنید.',
  NEW: 'قیف تازه',
  EDIT: 'ویرایش قیف',
  NAME: 'نام قیف',
  IS_DEFAULT: 'قیف پیش‌فرض',
  DEFAULT: 'پیش‌فرض',
  STAGES: 'مراحل',
  STAGE_NAME: 'نام مرحله',
  PROBABILITY: 'احتمال موفقیت (درصد)',
  STALE_DAYS: 'مهلت بدون اقدام (روز)',
  STALE_HINT: 'خالی یعنی بدون مهلت',
  REQUIRED: 'فیلدهای لازم برای ورود به این مرحله',
  ADD_STAGE: 'افزودن مرحله',
  REMOVE_STAGE: 'حذف مرحله',
  MOVE_UP: 'بالاتر',
  SAVE: 'ذخیره قیف',
  DELETE_CONFIRM: (name: string) =>
    `قیف «${name}» حذف شود؟ قیفی که معامله باز دارد حذف نمی‌شود.`,
  STAGE_COUNT: (count: number, names: string) => `${count} مرحله: ${names}`,
} as const);

export const REQUIRED_FIELD_LABELS: Record<DealRequiredField, string> =
  localized({
    value: 'مبلغ',
    expectedCloseDate: 'تاریخ احتمالی بستن',
    probability: 'احتمال',
    notes: 'یادداشت',
    competitors: 'رقبا',
  });
