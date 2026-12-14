import { localized } from '@/shared/i18n/localized';

export const PIPELINE_TEXT = localized({
  TITLE: 'قیف فروش',
  NEW: 'فرصت تازه',
  DEAL_TITLE: 'عنوان فرصت',
  CONTACT: 'مخاطب',
  CONTACT_EMPTY: 'مخاطبی پیدا نشد',
  VALUE: 'ارزش احتمالی (تومان)',
  CLOSE_DATE: 'تاریخ احتمالی نهایی شدن',
  SAVE: 'ذخیره',
  MOVE_TO: 'انتقال به مرحله',
  WON: 'برنده شد',
  WON_NOTE: (title: string) => `«${title}» برنده شد. سفارشش را ثبت کنید؟`,
  CREATE_ORDER: 'ثبت سفارش',
  LATER: 'بعداً',
  LOST: 'از دست رفت',
  LOST_TITLE: 'ثبت از دست رفتن فرصت',
  LOST_REASON: 'دلیل',
  NEEDS_ACTION: 'فقط نیازمند اقدام',
  STALE: (days: string) => `${days} روز بدون اقدام`,
  IN_STAGE: (days: string) => `${days} روز در این مرحله`,
  COLUMN_TOTAL: (count: string, value: string) => `${count} فرصت · ${value}`,
  EMPTY_COLUMN: 'فرصتی نیست',
  LOAD_ERROR: 'دریافت قیف فروش ممکن نشد',
  NO_PACKAGE:
    'قیف فروش بخشی از افزونه بازاریابی است و برای این مرکز فعال نیست.',
  DROP_HINT: 'برای جابه‌جایی معامله از فهرست «انتقال به مرحله» استفاده کنید',
} as const);
