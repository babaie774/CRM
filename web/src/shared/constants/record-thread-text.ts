import { localized } from '@/shared/i18n/localized';

export const RECORD_THREAD_TEXT = localized({
  TITLE: 'گفت‌وگو درباره این پرونده',
  EMPTY: 'هنوز پیامی نیست. سؤال یا توضیح را همین‌جا بنویسید.',
  MESSAGE: 'پیام',
  SEND: 'ارسال',
  LOAD_ERROR: 'گفت‌وگو بارگیری نشد.',
  CUSTOMER: 'مشتری',
  STAFF: 'کارشناس',
} as const);

export const RECORD_THREAD_TOGGLE_TEXT = localized({
  SHOW: 'گفت‌وگو درباره این مورد',
  HIDE: 'بستن گفت‌وگو',
} as const);
