import type { ChipTone } from '@/shared/components/base/Chip';
import { localized } from '@/shared/i18n/localized';

import type { LeadSourceEventStatus, LeadSourceKind } from '../hooks/types';

export const LEAD_SOURCES_TEXT = localized({
  TITLE: 'منابع خودکار لید',
  HINT: 'لیدهای فرم‌های تبلیغ اینستاگرام، دیوار، شیپور و سایت‌های دیگر خودکار با منبع درست ساخته می‌شوند. هر منبع نشانی وب‌هوک خودش را دارد.',
  NEW: 'منبع جدید',
  EDIT: 'ویرایش',
  DELETE: 'حذف',
  DELETE_CONFIRM: 'این منبع حذف شود؟ لیدهای ساخته‌شده می‌مانند.',
  LOAD_ERROR: 'اطلاعات بارگیری نشد. صفحه را دوباره باز کنید.',
  EMPTY: 'هنوز منبعی تعریف نشده است.',
  NAME: 'نام منبع',
  NAME_HINT: 'روی هر لید به‌عنوان منبع نوشته می‌شود.',
  KIND: 'نوع',
  ACTIVE: 'فعال',
  PAUSED: 'متوقف',
  IS_ACTIVE: 'منبع فعال است',
  WEBHOOK: 'نشانی وب‌هوک',
  SHARED_SECRET: 'رمز مشترک (دست‌کم ۱۶ نویسه)',
  SHARED_HINT:
    'سرویس یا واسط باید این رمز را در سرآیند x-webhook-secret بفرستد.',
  APP_SECRET: 'رمز برنامه متا (App Secret)',
  VERIFY_TOKEN: 'توکن تأیید وب‌هوک',
  PAGE_TOKEN: 'توکن صفحه با دسترسی leads_retrieval',
  META_HINT:
    'در تنظیمات برنامه متا، همین نشانی وب‌هوک و توکن تأیید را برای فیلد leadgen صفحه ثبت کنید.',
  SAVED_SECRET: 'ذخیره شده؛ برای تغییر، مقدار تازه بنویسید.',
  MARKETPLACE_HINT:
    'دیوار و شیپور فقط از راه سرویس رسمی همکاری یا یک واسط به این نشانی می‌فرستند. هر لید JSON با id، name، phone و در صورت امکان post_title است.',
  SAVE: 'ذخیره',
  CANCEL: 'انصراف',
  LEAD_COUNT: (count: string) => `${count} لید ساخته شده`,
  LAST_RECEIVED: (when: string) => `آخرین دریافت: ${when}`,
  LAST_ERROR: (error: string) => `آخرین خطا: ${error}`,
  EVENTS: 'لیدهای دریافتی',
  SHOW_EVENTS: 'دیدن لیدهای دریافتی',
  NO_EVENTS: 'هنوز چیزی دریافت نشده است.',
  EXTERNAL_ID: 'شناسه بیرونی',
  CONTACT: 'نام',
  RESULT: 'نتیجه',
  WHEN: 'زمان',
  OPEN_LEAD: 'دیدن لید',
});

export const KIND_LABELS: Record<LeadSourceKind, string> = localized({
  instagram: 'فرم تبلیغ اینستاگرام',
  divar: 'دیوار',
  sheypoor: 'شیپور',
  other: 'سایت یا واسط دیگر',
});

export const EVENT_STATUS_LABELS: Record<LeadSourceEventStatus, string> =
  localized({
    created: 'لید ساخته شد',
    duplicate: 'تکراری',
    failed: 'ناموفق',
  });

export const EVENT_STATUS_TONES: Record<LeadSourceEventStatus, ChipTone> = {
  created: 'good',
  duplicate: 'neutral',
  failed: 'bad',
};
