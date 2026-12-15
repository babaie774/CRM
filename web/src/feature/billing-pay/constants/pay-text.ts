import { localized } from '@/shared/i18n/localized';

export const PAY_TEXT = localized({
  PAGE_TITLE: 'پرداخت اشتراک',
  TITLE: 'صورتحساب اشتراک',
  LOAD_ERROR: 'صورتحساب پیدا نشد. لینک را دوباره از پیامک باز کنید.',
  BUSINESS: 'کسب‌وکار',
  NUMBER: 'شماره',
  PLAN: 'طرح',
  PERIOD: 'دوره',
  AMOUNT: 'مبلغ',
  STATUS: 'وضعیت',
  PAY: 'پرداخت آنلاین',
  PAID: 'این صورتحساب پرداخت شده است و اشتراک فعال است.',
  VOID: 'این صورتحساب باطل شده است.',
  REF: 'کد پیگیری',
  OFFLINE: 'پرداخت آنلاین هنوز فعال نیست؛ برای پرداخت با پشتیبانی تماس بگیرید.',
  CHECKING: 'در حال بررسی نتیجه پرداخت…',
  RESULT_OK: 'پرداخت موفق بود. اشتراک فعال شد.',
  RESULT_FAILED:
    'پرداخت انجام نشد یا لغو شد. اگر مبلغی کم شده، تا ۷۲ ساعت به حسابتان برمی‌گردد.',
  TRY_AGAIN: 'تلاش دوباره',
  TO_PANEL: 'ورود به پنل',
  BACK: 'بازگشت به صورتحساب',
} as const);

export const PAY_PATHS = {
  invoice: (token: string) => `/pay/${token}`,
  panel: '/',
};
