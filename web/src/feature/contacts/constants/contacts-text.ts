import { localized } from '@/shared/i18n/localized';
import type {
  ActivityType,
  ContactRole,
  LifecycleStage,
  MessageStatus,
  MessengerApp,
} from '@/api';
import type { ChipTone } from '@/shared/components/base/Chip';

export const CONTACTS_TEXT = localized({
  SMS: 'ارسال پیامک',
  CALL: 'تماس',
  DIAL_SENT: 'تلفن داخلی شما زنگ می‌خورد؛ گوشی را بردارید.',
  SMS_TEMPLATE: 'قالب',
  SMS_FREE_TEXT: 'متن آزاد',
  SMS_TEXT: 'متن پیامک',
  SMS_SEND: 'ارسال',
  SMS_AGAIN: 'پیامک دیگر',
  BULK_SMS: (count: string) => `پیامک به ${count} مخاطب انتخاب‌شده`,
  BULK_RESULT: (queued: string, skipped: string) =>
    `${queued} پیامک در صف ارسال قرار گرفت؛ ${skipped} مخاطب بی‌شماره یا لغو اشتراک‌کرده کنار گذاشته شد`,
  SELECT_ALL: 'انتخاب همه این صفحه',
  SELECT_ONE: (name: string) => `انتخاب ${name}`,
  CLEAR_SELECTION: 'لغو انتخاب',
  MENTION: 'خبر دادن به همکاران',
  MENTIONED: 'خبر داده شد به',
  TITLE: 'مخاطبان',
  NEW: 'مخاطب تازه',
  SEARCH: 'جستجو در نام، تلفن یا ایمیل',
  ALL_STAGES: 'همه مراحل',
  STAGE: 'مرحله',
  NAME: 'نام',
  PHONE: 'تلفن',
  CITY: 'شهر',
  OWNER: 'مسئول',
  LAST_ACTIVITY: 'آخرین تماس',
  EMPTY: 'مخاطبی با این فیلتر پیدا نشد',
  LOAD_ERROR: 'دریافت مخاطبان ممکن نشد',
  TYPE: 'نوع',
  PERSON: 'شخص',
  ORGANIZATION: 'سازمان',
  PHONES: 'تلفن‌ها',
  PHONES_HINT: 'چند شماره را با ویرگول جدا کنید',
  EMAILS: 'ایمیل‌ها',
  SOURCE: 'منبع آشنایی',
  TAGS: 'برچسب‌ها',
  TAGS_HINT: 'با ویرگول جدا کنید',
  DESCRIPTION: 'توضیح',
  SAVE: 'ذخیره',
  EDIT: 'ویرایش',
  DELETE: 'حذف',
  DELETE_TITLE: 'حذف مخاطب',
  DELETE_MESSAGE: (name: string) =>
    `«${name}» به سطل بازیافت می‌رود و از فهرست‌ها برداشته می‌شود.`,
  DETAILS: 'مشخصات',
  TIMELINE: 'سوابق تماس و یادداشت',
  NO_TIMELINE: 'هنوز سابقه‌ای ثبت نشده است',
  LOG: 'ثبت سابقه',
  ACTIVITY_TYPE: 'نوع سابقه',
  SUBJECT: 'موضوع',
  BODY: 'شرح',
  OPEN_TASKS: 'وظایف باز این مخاطب',
  NO_TASKS: 'وظیفه بازی ندارد',
  INVOICES: 'فاکتورها و پیش‌فاکتورها',
  NO_INVOICES: 'سندی ندارد',
  NOT_FOUND: 'این مخاطب پیدا نشد یا به آن دسترسی ندارید',
  NONE: '—',
  ROLES: 'نقش‌ها',
  ALL_ROLES: 'همه نقش‌ها',
  ROLE: 'نقش',
  MESSENGERS: 'شناسه در پیام‌رسان‌ها',
  MESSENGER_HINT: 'شناسه یا شماره‌ی کاربر در همان پیام‌رسان',
} as const);

export const ROLE_LABELS: Record<ContactRole, string> = localized({
  customer: 'مشتری',
  supplier: 'تأمین‌کننده',
  partner: 'همکار تجاری',
  employee: 'کارمند',
});

export const MESSENGER_LABELS: Record<MessengerApp, string> = localized({
  telegram: 'تلگرام',
  bale: 'بله',
  eitaa: 'ایتا',
  rubika: 'روبیکا',
  whatsapp: 'واتساپ',
  instagram: 'اینستاگرام',
});

export const STAGE_LABELS: Record<LifecycleStage, string> = localized({
  lead: 'سرنخ',
  prospect: 'مشتری بالقوه',
  customer: 'مشتری',
  inactive: 'غیرفعال',
});

export const STAGE_TONES: Record<LifecycleStage, ChipTone> = {
  lead: 'info',
  prospect: 'warn',
  customer: 'good',
  inactive: 'neutral',
};

export const ACTIVITY_LABELS: Record<ActivityType, string> = localized({
  note: 'یادداشت',
  call: 'تماس تلفنی',
  meeting: 'جلسه',
  sms: 'پیامک',
  email: 'ایمیل',
});

export const SMS_RESULT_TEXT: Record<MessageStatus, string> = localized({
  queued: 'پیامک در صف ارسال است',
  sending: 'پیامک در حال ارسال است',
  sent: 'پیامک ارسال شد',
  failed: 'ارسال پیامک ناموفق بود؛ در سابقه پیام‌ها ثبت شد',
  skipped: 'سرویس پیامک هنوز تنظیم نشده؛ پیام فقط در سابقه ثبت شد',
});
