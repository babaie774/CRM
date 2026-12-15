import { localized } from '@/shared/i18n/localized';

export const INVOICE_PAY_TEXT = localized({
  TITLE: 'پرداخت فاکتور',
  LOAD_ERROR: 'لینک پرداخت پیدا نشد. لینک را دوباره از پیامک باز کنید.',
  BUSINESS: 'فروشنده',
  NUMBER: 'شماره فاکتور',
  AMOUNT: 'مبلغ قابل پرداخت',
  KIND: 'نوع',
  KIND_INSTALLMENT: 'قسط',
  KIND_BALANCE: 'مانده فاکتور',
  EXPIRES: 'مهلت پرداخت',
  REF: 'کد پیگیری',
  PAY: 'پرداخت آنلاین',
  PAID: 'این مبلغ پرداخت شده است. سپاس از شما.',
  CANCELLED: 'این لینک پرداخت باطل شده است.',
  EXPIRED: 'مهلت این لینک تمام شده است. لینک تازه را از فروشنده بخواهید.',
  CHECKING: 'در حال بررسی نتیجه پرداخت…',
  RESULT_OK: 'پرداخت موفق بود و در فاکتور ثبت شد.',
  RESULT_FAILED:
    'پرداخت انجام نشد یا لغو شد. اگر مبلغی کم شده، تا ۷۲ ساعت به حسابتان برمی‌گردد.',
  BACK: 'بازگشت به صفحه پرداخت',
} as const);

export const INVOICE_PAY_PATHS = {
  link: (token: string) => `/p/${token}`,
};
