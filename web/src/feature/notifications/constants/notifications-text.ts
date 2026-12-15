import { localized } from '@/shared/i18n/localized';
import type { NotificationCategory } from '@/api';

export const NOTIFICATIONS_TEXT = localized({
  TITLE: 'اعلان‌ها',
  BELL: 'اعلان‌ها',
  BELL_UNREAD: (count: string) => `اعلان‌ها، ${count} خوانده‌نشده`,
  UNREAD_ONLY: 'فقط خوانده‌نشده‌ها',
  READ_ALL: 'خواندن همه',
  MARK_READ: 'خوانده شد',
  OPEN: 'باز کردن',
  EMPTY: 'اعلانی نیست',
  LOAD_ERROR: 'اعلان‌ها دریافت نشد',
  NEW: 'تازه',
  SETTINGS: 'تنظیم اعلان‌ها',
  SETTINGS_TITLE: 'اعلان‌های من',
  SETTINGS_HINT:
    'اعلان‌های هر بخش را که لازم ندارید خاموش کنید. یادآوری‌های ضروری (وظیفه، نوبت و تنظیمات) همیشه می‌رسند.',
  ESSENTIAL: 'ضروری؛ همیشه روشن',
  SAVE: 'ذخیره',
} as const);

export const CATEGORY_LABELS: Record<NotificationCategory, string> = localized({
  tasks: 'وظایف و یادآوری‌ها',
  appointments: 'نوبت‌ها',
  tickets: 'تیکت‌ها',
  invoices: 'فاکتورها',
  cheques: 'چک‌ها',
  pipeline: 'معاملات',
  leads: 'لیدها',
  calls: 'تماس‌ها',
  contacts: 'مخاطبان',
  documents: 'مدارک',
  orders: 'سفارش‌ها',
  services: 'اجرای خدمت',
  upsell: 'پیشنهاد مکمل',
  clinic: 'کلینیک',
  reports: 'گزارش‌های زمان‌بندی‌شده',
  settings: 'تنظیمات و امنیت',
  other: 'سایر',
});
