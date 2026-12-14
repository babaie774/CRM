import { localized } from '@/shared/i18n/localized';

export const RESELLER_PATHS = {
  list: '/resellers',
  detail: (id: string) => `/resellers/${id}`,
  contact: (id: string) => `/contacts/${id}`,
  invoice: (id: string) => `/invoices/${id}`,
  portalHome: '/portal',
  portalLogin: '/portal/login',
};

export const RESELLER_TEXT = localized({
  TITLE: 'نمایندگان فروش',
  HINT: 'نماینده هر کشور یا منطقه با ورود به پورتال فقط مشتریان، فروش و پورسانت خودش را می‌بیند. لیدی که نماینده معرفی کند، خودبه‌خود مشتری او می‌شود.',
  NEW: 'نماینده تازه',
  EDIT: 'ویرایش',
  CONTACT: 'مخاطب نماینده',
  NO_CONTACT: 'مخاطبی پیدا نشد',
  REGION: 'کشور یا منطقه',
  RATE: 'درصد پورسانت',
  ACTIVE: 'فعال',
  INACTIVE: 'غیرفعال',
  NOTE: 'یادداشت',
  SAVE: 'ذخیره',
  EMPTY: 'هنوز نماینده‌ای تعریف نشده است.',
  LOAD_ERROR: 'بارگیری انجام نشد. دوباره امتحان کنید.',
  CUSTOMERS_COUNT: (count: string) => `${count} مشتری`,
  RATE_LINE: (rate: string) => `${rate}٪ پورسانت`,
  PORTAL_NOTE:
    'برای ورود نماینده به پورتال، از پرونده همین مخاطب دسترسی پورتال بسازید.',
  /* detail */
  BACK: 'همه نمایندگان',
  FROM: 'از تاریخ',
  TO: 'تا تاریخ',
  SALES: 'دریافتی از مشتریان',
  COMMISSION: 'پورسانت',
  CUSTOMERS: 'مشتریان',
  PAYING: 'مشتریان پرداخت‌کننده',
  CUSTOMER_LIST: 'مشتریان نماینده',
  NO_CUSTOMERS: 'هنوز مشتری‌ای به این نماینده سپرده نشده است.',
  ASSIGN: 'سپردن مشتری',
  CUSTOMER: 'مشتری',
  RELEASE: 'جدا کردن',
  PAID_TOTAL: 'کل پرداختی',
  SINCE: 'از',
  INVOICES: 'فاکتورهای مشتریان',
  NO_INVOICES: 'فاکتوری نیست.',
  NUMBER: 'شماره',
  DATE: 'تاریخ',
  TOTAL: 'مبلغ',
  PAID: 'پرداخت‌شده',
  STATUS: 'وضعیت',
  /* contact panel */
  PANEL: 'نمایندگی فروش',
  IS_RESELLER: 'این مخاطب نماینده فروش است',
  SERVED_BY: 'نماینده این مشتری',
  NONE: 'این مشتری نماینده ندارد.',
  OPEN: 'دیدن نماینده',
  /* portal */
  PORTAL_TITLE: 'پنل نمایندگی',
  PORTAL_HINT: 'مشتریان، فروش و پورسانت شما',
  LOADING: 'در حال بارگیری…',
  BACK_PORTAL: 'بازگشت به پورتال',
} as const);

export const RESELLER_INVOICE_STATUS: Record<string, string> = localized({
  issued: 'صادرشده',
  partially_paid: 'بخشی پرداخت‌شده',
  paid: 'پرداخت‌شده',
  cancelled: 'لغوشده',
});

export const RATE_MAX = 100;
export const RATE_STEP = 0.5;
export const REGION_MAX = 60;
export const NOTE_MAX = 500;
