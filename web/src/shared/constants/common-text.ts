import { localized } from '@/shared/i18n/localized';

/** Words the shared components and screens reuse. */
export const COMMON_TEXT = localized({
  CANCEL: 'انصراف',
  LIST_SEPARATOR: '، ',
  /** Points from the old value to the new one in the reading direction. */
  ARROW_TO: '←',
  CLOSE: 'بستن',
  LOADING: 'در حال دریافت…',
  CHANGE: 'تغییر',
  COPIED: 'کپی کردم',
  PAGES: 'صفحه‌ها',
  PREVIOUS_PAGE: 'صفحه قبل',
  NEXT_PAGE: 'صفحه بعد',
  PAGE_OF: (page: string, count: string) => `صفحه ${page} از ${count}`,
  PERCENT: (value: string) => `${value}٪`,
  INVOICE_COUNT: (count: string) => `${count} فاکتور`,
  QUOTE_COUNT: (count: string) => `${count} پیش‌فاکتور`,
  CONTACT_COUNT: (count: string) => `${count} مخاطب`,
  INVOICE: 'فاکتور',
  QUOTE: 'پیش‌فاکتور',
  TOMANS: (amount: string) => `${amount} تومان`,
  MILLION_TOMANS: (amount: string) => `${amount} میلیون تومان`,
  NETWORK_ERROR: 'ارتباط با سرور برقرار نشد',
  INVOICE_NUMBER_NOT_FOUND: 'فاکتوری با این شماره پیدا نشد',
  TITLE_APP: 'سی‌آر‌ام',
  TITLE_PAY: 'پرداخت اشتراک',
  TITLE_CHAT: 'گفت‌وگوی آنلاین',
  TITLE_FORM: 'فرم تماس',
  TITLE_INVOICE_PAY: 'پرداخت فاکتور',
  TITLE_VENDOR: 'پنل فروشنده',
  TITLE_PORTAL: 'پورتال مشتریان',
});
