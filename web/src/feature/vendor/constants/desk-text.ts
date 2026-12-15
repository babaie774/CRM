import { localized } from '@/shared/i18n/localized';

export const DESK_PATHS = {
  desk: '/vendor/support-chat',
  thread: (id: string) => `/vendor/support-chat/${id}`,
  followUps: '/vendor/follow-ups',
};

export const DESK_BODY_MAX = 4000;

export const DESK_TEXT = localized({
  DESK: 'گفت‌وگوهای پشتیبانی',
  FOLLOW_UPS: 'پیگیری مشتریان',
  STATUS: 'وضعیت',
  ALL: 'همه',
  EMPTY: 'گفت‌وگویی نیست.',
  CUSTOMER: 'کسب‌وکار',
  USER: 'کاربر',
  SUBJECT: 'موضوع',
  LAST: 'آخرین پیام',
  OPEN: 'باز کردن',
  OPEN_LABEL: (subject: string) => `باز کردن گفت‌وگوی ${subject}`,
  NEW: 'تازه',
  BACK: 'همه گفت‌وگوها',
  REPLY: 'پاسخ پشتیبانی',
  SEND: 'ارسال پاسخ',
  CLOSE: 'بستن گفت‌وگو',
  CLOSED: 'این گفت‌وگو بسته شده است.',
  SUPPORT: 'پشتیبانی',
  PAGE_NOTE: (path: string, version: string) =>
    `صفحه: ${path} · نسخه: ${version}`,
  LOAD_ERROR: 'اطلاعات دریافت نشد',
  // Usage and customer success (29.05)
  USAGE: 'استفاده واقعی',
  HEALTH: 'امتیاز سلامت',
  WEEKLY_USERS: 'کاربران فعال این هفته',
  PREVIOUS_USERS: 'هفته قبل',
  SETUP: 'پیشرفت راه‌اندازی',
  WEEKS: 'کاربران فعال هفتگی',
  WEEK_OF: 'هفته',
  SECTIONS: 'بخش‌های پراستفاده (۳۰ روز)',
  REQUESTS: 'درخواست',
  USERS: 'کاربر',
  HEALTH_MAX: '/۱۰۰',
  UNUSED: 'بخش‌های بی‌استفاده',
  NONE: 'هیچ',
  OWNER: 'مسئول موفقیت مشتری',
  NO_OWNER: 'بدون مسئول',
  SAVE_OWNER: 'ذخیره مسئول',
  REASON: 'دلیل',
  ACTIVE_USERS: 'کاربران فعال (اکنون / قبل)',
  CREATED: 'ساخته شده',
  DONE: 'انجام شد',
  DONE_LABEL: (name: string) => `پیگیری ${name} انجام شد`,
  FOLLOW_UPS_EMPTY: 'پیگیری‌ای نیست.',
  FOLLOW_UPS_HINT:
    'هر روز صبح، کسب‌وکاری که استفاده‌اش بیش از نصف افت کند یا دو هفته استفاده نکند اینجا می‌آید و به مسئولش اعلان می‌رود.',
} as const);

export const THREAD_STATUS_LABELS: Record<string, string> = localized({
  open: 'منتظر پاسخ',
  answered: 'پاسخ داده شد',
  closed: 'بسته',
});

export const FOLLOW_UP_STATUS_LABELS: Record<string, string> = localized({
  open: 'باز',
  done: 'انجام شد',
});

export const FOLLOW_UP_REASON_LABELS: Record<string, string> = localized({
  usage_drop: 'افت استفاده',
  inactive: 'بی‌استفاده',
});
