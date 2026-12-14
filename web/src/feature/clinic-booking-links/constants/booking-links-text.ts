import type { ChipTone } from '@/shared/components/base/Chip';
import { localized } from '@/shared/i18n/localized';

import type { BookingLinkEventStatus, BookingLinkKind } from '../hooks/types';

export const BOOKING_LINKS_TEXT = localized({
  TITLE: 'نوبت‌دهی آنلاین',
  HINT: 'نوبت‌هایی که بیماران در پذیرش۲۴، نوبت یا سایت دیگر می‌گیرند خودکار در تقویم کلینیک ثبت می‌شود و آن سایت نوبت‌های خالی پزشکان را از همین‌جا می‌خواند.',
  PARTNER_HINT:
    'این سایت‌ها نوبت را فقط از راه سرویس رسمی همکاری یا یک واسط به این نشانی‌ها می‌فرستند. رمز مشترک را در سرآیند x-webhook-secret می‌فرستند.',
  NEW: 'اتصال جدید',
  EDIT: 'ویرایش',
  DELETE: 'حذف',
  DELETE_CONFIRM: 'این اتصال حذف شود؟ نوبت‌های ثبت‌شده می‌مانند.',
  LOAD_ERROR: 'اطلاعات بارگیری نشد. صفحه را دوباره باز کنید.',
  EMPTY: 'هنوز اتصالی تعریف نشده است.',
  NAME: 'نام اتصال',
  KIND: 'سایت',
  ACTIVE: 'فعال',
  PAUSED: 'متوقف',
  IS_ACTIVE: 'اتصال فعال است',
  SERVICE: 'خدمت کلینیک',
  SERVICE_HINT:
    'نوبت‌های این سایت برای این خدمت ثبت می‌شود و طول نوبت از آن خوانده می‌شود.',
  DOCTORS: 'پزشکان',
  DOCTOR: 'پزشک',
  DOCTOR_REF: 'شناسه پزشک در سایت',
  ADD_DOCTOR: 'افزودن پزشک',
  REMOVE_DOCTOR: 'حذف این پزشک',
  DOCTOR_ROW: (index: string) => `پزشک ${index}`,
  HOURS: 'ساعت کاری (به وقت تهران)',
  WEEKDAYS: 'روزهای کاری',
  DAY_START: 'شروع',
  DAY_END: 'پایان',
  DAYS_AHEAD: 'چند روز آینده',
  SECRET: 'رمز مشترک (دست‌کم ۱۶ نویسه)',
  SAVED_SECRET: 'ذخیره شده؛ برای تغییر، مقدار تازه بنویسید.',
  SAVE: 'ذخیره',
  CANCEL: 'انصراف',
  BOOKINGS_URL: 'نشانی دریافت نوبت',
  SLOTS_URL: 'نشانی نوبت‌های خالی',
  BOOKING_COUNT: (count: string) => `${count} نوبت ثبت شده`,
  LAST_RECEIVED: (when: string) => `آخرین نوبت: ${when}`,
  LAST_PULLED: (when: string) => `آخرین خواندن نوبت‌های خالی: ${when}`,
  LAST_ERROR: (error: string) => `آخرین خطا: ${error}`,
  SHOW_EVENTS: 'دیدن نوبت‌های دریافتی',
  EVENTS: 'نوبت‌های دریافتی',
  NO_EVENTS: 'هنوز نوبتی دریافت نشده است.',
  WHEN: 'زمان دریافت',
  PATIENT: 'بیمار',
  STARTS_AT: 'زمان نوبت',
  EXTERNAL_ID: 'شناسه در سایت',
  RESULT: 'نتیجه',
});

export const KIND_LABELS: Record<BookingLinkKind, string> = localized({
  paziresh24: 'پذیرش۲۴',
  nobat: 'نوبت',
  other: 'سایت یا واسط دیگر',
});

export const WEEKDAY_LABELS: string[] = localized([
  'یکشنبه',
  'دوشنبه',
  'سه‌شنبه',
  'چهارشنبه',
  'پنجشنبه',
  'جمعه',
  'شنبه',
]);

/** Iranian week order, Saturday first, as JavaScript day numbers. */
export const WEEK_ORDER = [6, 0, 1, 2, 3, 4, 5];

export const EVENT_LABELS: Record<BookingLinkEventStatus, string> = localized({
  booked: 'نوبت ثبت شد',
  cancelled: 'لغو شد',
  duplicate: 'تکراری',
  failed: 'ثبت نشد',
});

export const EVENT_TONES: Record<BookingLinkEventStatus, ChipTone> = {
  booked: 'good',
  cancelled: 'neutral',
  duplicate: 'info',
  failed: 'bad',
};
