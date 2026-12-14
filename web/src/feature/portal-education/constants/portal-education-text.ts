import { localized } from '@/shared/i18n/localized';
import type { PlanItemStatus } from '../hooks/types';

export const PORTAL_EDU_PATHS = {
  HOME: '/portal',
  LOGIN: '/portal/login',
};

export const WEEK_DAYS = localized([
  'شنبه',
  'یکشنبه',
  'دوشنبه',
  'سه‌شنبه',
  'چهارشنبه',
  'پنجشنبه',
  'جمعه',
]);

export const ITEM_STATUS_LABELS: Record<PlanItemStatus, string> = localized({
  done: 'کامل',
  partial: 'ناقص',
  missed: 'انجام نشد',
});

export const SERVICE_KIND_LABELS: Record<string, string> = localized({
  session: 'جلسه',
  follow_up: 'پیگیری',
});

export const REQUEST_STATUS_LABELS: Record<string, string> = localized({
  open: 'در انتظار پاسخ',
  done: 'انجام شد',
  rejected: 'رد شد',
});

export const PORTAL_EDU_TEXT = localized({
  TITLE: 'برنامه و گزارش تحصیلی',
  BACK: 'بازگشت به پرونده',
  LOADING: 'در حال دریافت…',
  LOAD_ERROR: 'اطلاعات دریافت نشد. دوباره تلاش کنید.',
  NO_STUDENTS: 'پرونده تحصیلی برای شما فعال نیست.',
  STUDENT: 'دانش‌آموز',
  NO_VALUE: '—',
  MINUTES: 'دقیقه',

  PLANS: 'برنامه هفتگی',
  NO_PLANS: 'هنوز برنامه‌ای منتشر نشده.',
  WEEK_OF: (date: string) => `هفته از ${date}`,
  DAY: 'روز',
  SUBJECT: 'درس',
  ACTIVITY: 'کار',
  SEEN: 'دیدم',
  ACKNOWLEDGE: 'برنامه را قبول دارم',
  ACKNOWLEDGED: 'تأیید کرده‌اید',
  ASK_CHANGE: 'درخواست تغییر',
  CHANGE_TEXT: 'چه چیزی باید تغییر کند؟',
  SEND: 'ارسال',
  SENT: 'درخواست شما فرستاده شد.',

  REPORT: 'گزارش روزانه',
  REPORT_HINT: 'برای هر ردیف امروز بنویسید چقدر انجام شد.',
  REPORT_DATE: 'تاریخ',
  NO_ITEMS_TODAY: 'برای این روز ردیفی در برنامه نیست.',
  STATUS: 'وضعیت',
  STUDY_MINUTES: 'دقیقه مطالعه',
  CORRECT: 'درست',
  WRONG: 'غلط',
  BLANK: 'نزده',
  SUMMARY: 'توضیح روز',
  DELAY: 'اگر عقب ماندید، چرا؟',
  SAVE_REPORT: 'ثبت گزارش',
  REPORT_SAVED: 'گزارش ثبت شد.',

  HISTORY: 'گزارش‌های اخیر',
  NO_REPORTS: 'گزارشی نیست.',
  STUDY_LINE: (minutes: string, correct: string, total: string) =>
    `${minutes} دقیقه مطالعه، ${correct} تست درست از ${total} تست`,
  FEEDBACK: 'بازخورد مشاور',

  PROGRESS: 'گزارش پیشرفت',
  NO_PROGRESS: 'گزارش پیشرفتی منتشر نشده.',
  RECOMMENDATIONS: 'پیشنهادها',

  SERVICES: 'خدمات و سهم ماهانه',
  NO_SERVICES: 'خدمتی ثبت نشده.',
  MONTH_USAGE: (kind: string, used: string, promised: string) =>
    `${kind}: ${used} از ${promised}`,

  REQUESTS: 'درخواست‌های من',
  ANSWER: 'پاسخ',
} as const);
