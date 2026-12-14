import { localized } from '@/shared/i18n/localized';

export const PORTAL_SERVICES_PATHS = {
  HOME: '/portal',
  LOGIN: '/portal/login',
} as const;

export const PORTAL_SERVICES_TEXT = localized({
  TITLE: 'خدمت‌ها و مدارک من',
  BACK: 'بازگشت به پورتال',
  LOADING: 'در حال بارگیری…',
  LOAD_ERROR: 'بارگیری انجام نشد. دوباره امتحان کنید.',
  JOBS: 'خدمت‌ها',
  NO_JOBS: 'خدمتی برای شما ثبت نشده.',
  PROGRESS: (done: number, total: number) =>
    `${done} از ${total} مرحله انجام شده`,
  CONFIRM_TITLE: 'آیا این خدمت را دریافت کردید؟',
  CONFIRM: 'بله، دریافت کردم',
  DISPUTE: 'نه، مشکلی هست',
  NOTE: 'توضیح (اختیاری)',
  YOUR_ANSWER: 'پاسخ شما',
  DOCUMENTS: 'مدارک درخواستی',
  NO_DOCUMENTS: 'مدرکی از شما خواسته نشده.',
  DUE: 'مهلت',
  TEXT_ANSWER: 'پاسخ',
  FILE: 'فایل',
  SEND: 'فرستادن',
  SENT_FILE: 'فایل فرستاده شده',
  FIX_NOTE: 'باید اصلاح شود',
  OPTIONAL: 'اختیاری',
  SESSIONS: 'جلسه‌های گروهی',
  NO_SESSIONS: 'در جلسه گروهی ثبت‌نام نشده‌اید.',
  CREDITS: 'سهمیه جلسه‌ها',
  CREDIT_LEFT: (left: number, total: number) =>
    `${left} از ${total} جلسه مانده`,
} as const);

export const PORTAL_JOB_STATUS = localized({
  open: 'در حال انجام',
  done: 'منتظر تأیید شما',
  confirmed: 'تأیید شده',
  disputed: 'اعتراض ثبت شده',
  cancelled: 'لغو شده',
} as const);

export const PORTAL_DOC_STATUS = localized({
  open: 'منتظر مدارک شما',
  in_review: 'در حال بررسی',
  complete: 'کامل',
} as const);

export const PORTAL_ITEM_STATUS = localized({
  missing: 'فرستاده نشده',
  submitted: 'در حال بررسی',
  accepted: 'تأیید شده',
  rejected: 'رد شده',
} as const);

export const PORTAL_ATTENDANCE = localized({
  booked: 'ثبت‌نام شده',
  present: 'حاضر',
  absent: 'غایب',
  excused: 'غیبت موجه',
} as const);
