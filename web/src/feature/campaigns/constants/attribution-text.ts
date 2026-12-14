import { localized } from '@/shared/i18n/localized';
import type { AttributionModel, TouchKind } from '../hooks/types';

export const ATTRIBUTION_PATHS = {
  report: '/reports/attribution',
  campaign: (id: string) => `/campaigns/${id}`,
  contact: (id: string) => `/contacts/${id}`,
};

export const ATTRIBUTION_TEXT = localized({
  TITLE: 'اثر کانال‌های جذب',
  HINT: 'پولی که مشتریان در این بازه پرداخته‌اند، بین همه کمپین‌ها، معرف‌ها و منبع‌هایی که در مسیر آشنایی هر مشتری بوده‌اند تقسیم می‌شود.',
  FROM: 'از تاریخ',
  TO: 'تا تاریخ',
  MODEL: 'روش تقسیم',
  TOTAL: 'کل دریافتی بازه',
  UNATTRIBUTED: 'بدون منبع ثبت‌شده',
  CAPTION: 'سهم هر کانال از دریافتی‌ها',
  CHANNEL: 'کانال',
  KIND_COLUMN: 'نوع',
  CUSTOMERS: 'مشتریان پرداخت‌کننده',
  TOUCHES: 'نقاط تماس',
  REVENUE: 'سهم از دریافتی',
  EMPTY: 'در این بازه پرداختی با منبع ثبت‌شده نیست.',
  LOAD_ERROR: 'بارگیری انجام نشد. دوباره امتحان کنید.',
  /* contact panel */
  PANEL: 'مسیر آشنایی مشتری',
  NONE: 'هنوز نقطه تماسی ثبت نشده است.',
  ADD: 'افزودن نقطه تماس',
  SAVE: 'ثبت',
  CANCEL: 'انصراف',
  CAMPAIGN: 'کمپین',
  REFERRER: 'معرف',
  SOURCE: 'منبع (مثلاً نمایشگاه)',
  WHEN: 'تاریخ',
  NOTE: 'یادداشت',
  KIND: 'نوع آشنایی',
  SOURCE_MAX: 60,
  NOTE_MAX: 200,
  CHOOSE: 'انتخاب کنید',
  NO_CONTACT: 'مخاطبی پیدا نشد',
  REMOVE: 'حذف',
  FROM_LEAD: 'از لید',
} as const);

export const TOUCH_KIND_LABELS: Record<TouchKind, string> = localized({
  campaign: 'کمپین',
  referral: 'معرفی',
  source: 'منبع دیگر',
});

export const MODEL_LABELS: Record<AttributionModel, string> = localized({
  linear: 'سهم برابر برای همه',
  first: 'همه به اولین آشنایی',
  last: 'همه به آخرین آشنایی',
  position: '۴۰٪ اول، ۴۰٪ آخر، بقیه بین میانی‌ها',
});
