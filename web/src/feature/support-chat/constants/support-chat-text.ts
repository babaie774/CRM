import { localized } from '@/shared/i18n/localized';

export const SUPPORT_SUBJECT_MAX = 120;
export const SUPPORT_BODY_MAX = 4000;

export const SUPPORT_CHAT_TEXT = localized({
  BUTTON: 'پشتیبانی',
  BUTTON_LABEL: (count: number) =>
    count ? `پشتیبانی، ${count} پاسخ تازه` : 'گفت‌وگو با پشتیبانی',
  TITLE: 'پشتیبانی نرم‌افزار',
  HINT: 'صفحه‌ای که در آن هستید و نسخه برنامه خودکار همراه پیام فرستاده می‌شود.',
  NEW: 'پرسش تازه',
  BACK: 'بازگشت به فهرست',
  SUBJECT: 'موضوع',
  BODY: 'پیام',
  SEND: 'ارسال',
  REPLY: 'پاسخ شما',
  NO_THREADS: 'هنوز گفت‌وگویی ندارید',
  LOAD_ERROR: 'دریافت گفت‌وگوها ممکن نشد',
  YOU: 'شما',
  SUPPORT: 'پشتیبانی',
  NEW_ANSWER: 'پاسخ تازه',
  CLOSED_NOTE: 'این گفت‌وگو بسته شده است؛ برای پرسش دیگر، پرسش تازه بسازید.',
  PAGE: (path: string) => `از صفحه ${path}`,
} as const);

export const STATUS_LABELS: Record<string, string> = localized({
  open: 'در انتظار پاسخ',
  answered: 'پاسخ داده شد',
  closed: 'بسته',
});
