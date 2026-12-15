import { localized } from '@/shared/i18n/localized';

export const PORTAL_PAGES_TEXT = localized({
  LOADING: 'در حال بارگیری…',
  LOAD_ERROR: 'این صفحه پیدا نشد یا بارگیری نشد.',
  BACK: 'بازگشت به پورتال',
  NO_RECORDS: 'هنوز موردی برای شما ثبت نشده است.',
  NO_FILES: 'فایلی برای شما نیست.',
  STATE: 'وضعیت',
  TITLE: 'عنوان درخواست',
  SEND: 'ارسال',
  SENT: 'درخواست شما ثبت شد.',
  CHOOSE: 'انتخاب کنید',
  YES: 'بله',
  NO: 'خیر',
  DOWNLOAD: (name: string) => `دریافت ${name}`,
} as const);

export const PORTAL_PAGES_PATHS = {
  HOME: '/portal',
  LOGIN: '/portal/login',
} as const;
