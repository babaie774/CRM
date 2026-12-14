import { localized } from '@/shared/i18n/localized';

export const DASHBOARD_TEXT = localized({
  TITLE: 'پیشخوان',
  OVERDUE_BAR: (count: string) => `${count} وظیفه از موعدش گذشته است`,
  OVERDUE_LINK: 'دیدن وظایف عقب‌افتاده',
  TODAY_TASKS: 'وظایف امروز',
  OVERDUE_TASKS: 'وظایف عقب‌افتاده',
  OPEN_TASKS_NOTE: (count: string) => `از ${count} وظیفه باز`,
  ON_TIME: 'انجام به‌موقع',
  ON_TIME_NOTE: 'در ۳۰ روز گذشته',
  NO_ON_TIME: 'هنوز داده‌ای نیست',
  OUTSTANDING: 'مانده طلب',
  OVERDUE_INVOICES_NOTE: (count: string, amount: string) =>
    `${count} فاکتور سررسیدگذشته، ${amount}`,
  RECEIVED: 'دریافتی این ماه',
  OPEN_QUOTES_NOTE: (count: string) => `${count} پیش‌فاکتور باز`,
  TODAY_LIST: 'کارهای امروز من',
  NO_TASKS_TODAY: 'برای امروز کاری ثبت نشده است',
  DONE: 'انجام شد',
  LOAD_ERROR: 'دریافت اطلاعات پیشخوان ممکن نشد',
} as const);
