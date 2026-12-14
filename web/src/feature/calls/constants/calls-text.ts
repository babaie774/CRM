import { localized, localizedFunction } from '@/shared/i18n/localized';
import type { ChipTone } from '@/shared/components/base/Chip';
import { formatNumber } from '@/shared/utils/format';

import type { CallDirection, CallOutcome, CallStatus } from '../hooks/types';

const SECONDS_IN_MINUTE = 60;

/** «۲ دقیقه ۵ ثانیه». */
export const formatSeconds = localizedFunction(
  (seconds: number | null): string => {
    if (seconds === null) return '—';
    const minutes = Math.floor(seconds / SECONDS_IN_MINUTE);
    const rest = seconds % SECONDS_IN_MINUTE;
    if (!minutes) return `${formatNumber(rest)} ثانیه`;
    return rest
      ? `${formatNumber(minutes)} دقیقه ${formatNumber(rest)} ثانیه`
      : `${formatNumber(minutes)} دقیقه`;
  }
);

export const CALLS_TEXT = localized({
  TITLE: 'تماس‌ها',
  LOAD_ERROR: 'تماس‌ها دریافت نشد. دوباره تلاش کنید.',
  EMPTY: 'تماسی پیدا نشد.',
  ALL: 'همه',
  DIRECTION: 'جهت',
  STATUS: 'وضعیت',
  OUTCOME: 'نتیجه',
  NEEDS_RESULT: 'فقط تماس‌های بدون نتیجه',
  WHEN: 'زمان',
  NUMBER: 'شماره',
  CONTACT: 'مخاطب',
  OPERATOR: 'اپراتور',
  WAIT: 'انتظار',
  TALK: 'مکالمه',
  ACTIONS: 'کار',
  NO_VALUE: '—',
  RESULT: 'ثبت نتیجه',
  EDIT_RESULT: 'ویرایش نتیجه',
  TRANSFER: 'سپردن به همکار',
  MAKE_LEAD: 'ساخت لید',
  LEAD: 'لید',
  RECORDING: 'فایل ضبط',
  AI_TOOLS: 'هوش مصنوعی',
  OPEN_CONTACT: 'پرونده',
  DIAL: 'تماس از پنل',
  DIAL_NUMBER: 'شماره مقصد',
  DIAL_CONTACT: 'یا یک مخاطب',
  NO_CONTACT: 'مخاطبی پیدا نشد.',
  CALL: 'تماس بگیر',
  DIAL_SENT: 'تلفن داخلی شما زنگ می‌خورد؛ گوشی را بردارید.',
  NOTE: 'توضیح تماس',
  NEXT_AT: 'موعد اقدام بعدی',
  NEXT_USER: 'مسئول اقدام بعدی',
  NEXT_HINT: 'برای «نیاز به پیگیری» لازم است.',
  CHOOSE: 'انتخاب کنید',
  SAVE_RESULT: 'ثبت نتیجه',
  TRANSFER_TO: 'همکار',
  TRANSFER_NOTE: 'توضیح برای همکار',
  SAVE_TRANSFER: 'سپردن',
  STATS: 'عملکرد اپراتورها',
  FROM: 'از تاریخ',
  TO: 'تا تاریخ',
  TOTAL: 'کل',
  INBOUND_COUNT: 'ورودی',
  OUTBOUND_COUNT: 'خروجی',
  ANSWERED: 'پاسخ‌داده',
  MISSED: 'بی‌پاسخ',
  AVG_WAIT: 'میانگین انتظار',
  AVG_TALK: 'میانگین مکالمه',
  NO_STATS: 'در این بازه تماسی نیست.',
  UNASSIGNED: 'بدون اپراتور',
  TASK_MADE: 'وظیفه پیگیری ساخته شد',
} as const);

export const DIRECTION_LABELS: Record<CallDirection, string> = localized({
  inbound: 'ورودی',
  outbound: 'خروجی',
});

export const STATUS_LABELS: Record<CallStatus, string> = localized({
  dialing: 'در حال شماره‌گیری',
  ringing: 'در حال زنگ',
  answered: 'در حال مکالمه',
  ended: 'پایان یافته',
  missed: 'بی‌پاسخ',
  failed: 'ناموفق',
});

export const STATUS_TONES: Record<CallStatus, ChipTone> = {
  dialing: 'info',
  ringing: 'info',
  answered: 'good',
  ended: 'neutral',
  missed: 'bad',
  failed: 'warn',
};

export const OUTCOME_LABELS: Record<CallOutcome, string> = localized({
  no_answer: 'پاسخ نداد',
  wrong_number: 'شماره اشتباه',
  consulted: 'مشاوره شد',
  needs_follow_up: 'نیاز به پیگیری',
  purchase: 'خرید',
});

export const LIVE_TEXT = localized({
  REGION: 'تماس در جریان',
  RINGING: (who: string) => `تماس ورودی از ${who}`,
  TALKING: (who: string) => `در حال مکالمه با ${who}`,
  OPEN: 'باز کردن پرونده',
  UNKNOWN: 'شماره ناشناس',
} as const);

export const SETTINGS_TEXT = localized({
  TITLE: 'مرکز تماس',
  LOAD_ERROR: 'تنظیمات دریافت نشد. دوباره تلاش کنید.',
  EVENTS: 'دریافت رویداد از مرکز تلفن',
  EVENTS_HINT:
    'مرکز تلفن یا رابط آن برای هر تماس رویدادهای زنگ، پاسخ، قطع و ضبط را به این نشانی بفرستد.',
  ROTATE: 'ساخت نشانی تازه',
  ROTATE_CONFIRM: 'نشانی فعلی بلافاصله از کار می‌افتد. ادامه می‌دهید؟',
  CONFIRM_TITLE: 'نشانی تازه',
  DIALER: 'تماس از پنل',
  DIALER_URL: 'نشانی رابط شماره‌گیری',
  DIALER_URL_HINT: 'خالی یعنی تماس از پنل خاموش است.',
  DIALER_TOKEN: 'توکن رابط',
  DIALER_TOKEN_SET: 'توکن ذخیره شده است؛ برای تغییر، مقدار تازه بنویسید.',
  EXTENSIONS: 'داخلی کاربران',
  USER: 'کاربر',
  EXTENSION: 'داخلی',
  ADD_EXTENSION: 'افزودن داخلی',
  REMOVE: 'حذف',
  RULES: 'قواعد',
  MISSED_HOURS: 'مهلت پیگیری تماس بی‌پاسخ (ساعت)',
  COLLISION: 'قفل شماره در حال تماس برای دیگران (دقیقه)',
  COLLISION_HINT: 'صفر یعنی بدون قفل',
  PRIVACY: 'ضبط مکالمه و حریم خصوصی',
  RECORDING_ON: 'نگهداری فایل ضبط مکالمه',
  RETENTION: 'مدت نگهداری (روز)',
  RETENTION_HINT: 'خالی یعنی تا حذف دستی',
  NOTICE: 'متن اطلاع‌رسانی ضبط به تماس‌گیرنده',
  SAVE: 'ذخیره تنظیمات',
  SAVED: 'تنظیمات ذخیره شد.',
} as const);
