import { localized } from '@/shared/i18n/localized';
import type { ChipTone } from '@/shared/components/base/Chip';

import type {
  ContractPeriod,
  ContractStatus,
  PayLinkStatus,
  TaxSubject,
  TaxSubmissionStatus,
} from '../hooks/types';

export const FINANCE_TEXT = localized({
  LOAD_ERROR: 'اطلاعات بارگیری نشد. صفحه را دوباره باز کنید.',
  SAVE: 'ذخیره',
  SAVED: 'ذخیره شد.',
  // settings
  SETTINGS_TITLE: 'تنظیمات مالی',
  SETTINGS_HINT:
    'این اطلاعات روی فاکتور رسمی چاپ می‌شود و برای پرداخت آنلاین و ارسال به سامانه مودیان لازم است.',
  SETTINGS_READ_ONLY: 'فقط مالک کسب‌وکار می‌تواند این تنظیمات را تغییر دهد.',
  SELLER: 'مشخصات فروشنده',
  LEGAL_NAME: 'نام حقوقی',
  ECONOMIC_CODE: 'کد اقتصادی',
  NATIONAL_ID: 'شناسه ملی',
  REGISTRATION_NO: 'شماره ثبت',
  POSTAL_CODE: 'کد پستی',
  PHONE: 'تلفن',
  ADDRESS: 'نشانی',
  FOOTER: 'متن پایین فاکتور',
  ONLINE_PAY: 'پرداخت آنلاین',
  MERCHANT_ID: 'کد پذیرنده زرین‌پال',
  ONLINE_READY: 'پرداخت آنلاین آماده است.',
  ONLINE_NOT_READY: 'تا کد پذیرنده وارد نشود، لینک پرداخت ساخته نمی‌شود.',
  TAX: 'سامانه مودیان',
  TAX_ENABLED: 'ارسال فاکتورها به سامانه مودیان',
  TAX_MEMORY_ID: 'شناسه یکتای حافظه مالیاتی',
  TAX_SERVICE_ID: 'شناسه کالا یا خدمت پیش‌فرض',
  TAX_BRIDGE_URL: 'نشانی سرویس واسط',
  TAX_BRIDGE_TOKEN: 'توکن سرویس واسط',
  TAX_TOKEN_SAVED: 'توکن ذخیره شده است. برای تغییر، توکن تازه را وارد کنید.',
  TAX_READY: 'ارسال به سامانه مودیان آماده است.',
  TAX_NOT_READY:
    'برای ارسال، کد اقتصادی، شناسه حافظه، نشانی و توکن سرویس واسط لازم است.',
  // contracts
  CONTRACTS_TITLE: 'قراردادهای دوره‌ای',
  CONTRACTS_HINT:
    'در تاریخ هر دوره، فاکتور قرارداد خودکار ساخته می‌شود و در صورت انتخاب، لینک پرداخت پیامک می‌شود.',
  NEW_CONTRACT: 'قرارداد جدید',
  EDIT_CONTRACT: 'ویرایش قرارداد',
  CONTRACT: 'قرارداد',
  CONTRACT_TITLE: 'عنوان قرارداد',
  PAYER: 'پرداخت‌کننده',
  SERVICE_CONTACT: 'دریافت‌کننده خدمت',
  SERVICE_HINT:
    'اگر خدمت برای شخص دیگری است (مثلاً دانش‌آموز)، او را انتخاب کنید.',
  CONTACT_EMPTY: 'شخصی پیدا نشد.',
  PERIOD: 'دوره',
  START_DATE: 'تاریخ شروع',
  END_DATE: 'تاریخ پایان',
  NEXT_INVOICE: 'فاکتور بعدی',
  PERIOD_AMOUNT: 'مبلغ هر دوره',
  INVOICE_COUNT: 'فاکتورهای ساخته‌شده',
  LAST_INVOICE: 'آخرین فاکتور',
  STATUS: 'وضعیت',
  AUTO_ISSUE: 'فاکتور خودکار صادر شود (نه پیش‌نویس)',
  SEND_PAY_LINK: 'لینک پرداخت برای پرداخت‌کننده پیامک شود',
  NOTES: 'یادداشت',
  LINES: 'اقلام هر دوره',
  LINE_DESCRIPTION: 'شرح',
  QUANTITY: 'تعداد',
  UNIT_PRICE: 'مبلغ واحد (تومان)',
  DISCOUNT: 'تخفیف (تومان)',
  TAX_RATE: 'مالیات (درصد)',
  ADD_LINE: 'افزودن قلم',
  REMOVE_LINE: 'حذف',
  SEARCH: 'جستجوی عنوان یا شخص',
  ALL: 'همه',
  EMPTY_CONTRACTS: 'هنوز قراردادی ثبت نشده است.',
  NOT_FOUND: 'قرارداد پیدا نشد.',
  PAUSE: 'توقف',
  RESUME: 'ادامه',
  CANCEL_CONTRACT: 'لغو قرارداد',
  CANCEL_CONFIRM:
    'با لغو، دیگر فاکتوری برای این قرارداد ساخته نمی‌شود. فاکتورهای قبلی می‌مانند.',
  INVOICE_NOW: 'صدور فاکتور این دوره',
  INVOICED: 'فاکتور ساخته شد:',
  OPEN_INVOICE: 'مشاهده فاکتور',
  EDIT: 'ویرایش',
  CLOSE_EDIT: 'بستن ویرایش',
  // pay links
  PAY_LINKS: 'لینک پرداخت',
  PAY_LINKS_EMPTY: 'هنوز لینکی برای این فاکتور ساخته نشده است.',
  PAY_FOR: 'پرداخت برای',
  PAY_BALANCE: 'کل مانده فاکتور',
  INSTALLMENT: 'قسط',
  SEND_SMS: 'لینک پیامک شود',
  SMS_PHONE: 'شماره موبایل (خالی = شماره مشتری)',
  CREATE_LINK: 'ساخت لینک',
  COPY: 'کپی لینک',
  COPIED: 'لینک کپی شد.',
  CANCEL_LINK: 'باطل کردن',
  SENT_TO: 'پیامک به',
  EXPIRES: 'مهلت',
  PAID_AT: 'پرداخت',
  NOT_PAYABLE: 'این فاکتور مانده‌ای برای پرداخت ندارد.',
  // tax
  TAX_TITLE: 'ارسال‌های سامانه مودیان',
  TAX_PANEL: 'سامانه مودیان',
  TAX_EMPTY: 'هنوز فاکتوری به سامانه مودیان فرستاده نشده است.',
  TAX_INVOICE_EMPTY: 'این فاکتور هنوز فرستاده نشده است.',
  TAX_ID: 'شماره مالیاتی',
  REFERENCE: 'شماره پیگیری',
  SENT_AT: 'زمان ارسال',
  SUBJECT: 'موضوع',
  ERRORS: 'خطا',
  INVOICE: 'فاکتور',
  SEND_TAX: 'ارسال به سامانه',
  RESEND_TAX: 'ارسال دوباره',
  CANCEL_TAX: 'ارسال ابطال',
  CHECK: 'استعلام وضعیت',
  TAX_OFF: 'ارسال به سامانه مودیان در تنظیمات مالی خاموش است.',
  TO_SETTINGS: 'تنظیمات مالی',
  // print
  PRINT: 'چاپ فاکتور رسمی',
  PRINT_NOW: 'چاپ',
  PRINT_TITLE: 'صورتحساب فروش کالا و خدمات',
  BUYER: 'مشخصات خریدار',
  NAME: 'نام',
  ROW: 'ردیف',
  LINE_NET: 'مبلغ پس از تخفیف',
  LINE_TAX: 'مالیات',
  LINE_TOTAL: 'جمع',
  SUM_NET: 'جمع پس از تخفیف',
  SUM_TAX: 'جمع مالیات و عوارض',
  SUM_TOTAL: 'مبلغ کل',
  PAID: 'پرداخت‌شده',
  BALANCE: 'مانده',
  NUMBER: 'شماره',
  DATE: 'تاریخ',
  SELLER_SIGN: 'مهر و امضای فروشنده',
  BUYER_SIGN: 'مهر و امضای خریدار',
  BACK: 'بازگشت به فاکتور',
} as const);

export const PERIOD_LABELS: Record<ContractPeriod, string> = localized({
  monthly: 'ماهانه',
  quarterly: 'سه‌ماهه',
  yearly: 'سالانه',
});

export const CONTRACT_STATUS_LABELS: Record<ContractStatus, string> = localized(
  {
    active: 'فعال',
    paused: 'متوقف',
    cancelled: 'لغو شده',
    ended: 'پایان یافته',
  }
);

export const CONTRACT_STATUS_TONES: Record<ContractStatus, ChipTone> = {
  active: 'good',
  paused: 'warn',
  cancelled: 'neutral',
  ended: 'neutral',
};

export const PAY_LINK_STATUS_LABELS: Record<PayLinkStatus, string> = localized({
  open: 'باز',
  paid: 'پرداخت شده',
  cancelled: 'باطل',
});

export const PAY_LINK_STATUS_TONES: Record<PayLinkStatus, ChipTone> = {
  open: 'info',
  paid: 'good',
  cancelled: 'neutral',
};

export const TAX_STATUS_LABELS: Record<TaxSubmissionStatus, string> = localized(
  {
    pending: 'در انتظار پاسخ',
    accepted: 'پذیرفته شد',
    rejected: 'رد شد',
    failed: 'ارسال نشد',
  }
);

export const TAX_STATUS_TONES: Record<TaxSubmissionStatus, ChipTone> = {
  pending: 'warn',
  accepted: 'good',
  rejected: 'bad',
  failed: 'bad',
};

export const TAX_SUBJECT_LABELS: Record<TaxSubject, string> = localized({
  original: 'اصلی',
  cancellation: 'ابطال',
});

export const FINANCE_PATHS = {
  settings: '/settings/finance',
  contracts: '/contracts',
  newContract: '/contracts/new',
  contract: (id: string) => `/contracts/${id}`,
  invoice: (id: string) => `/invoices/${id}`,
  print: (id: string) => `/invoices/${id}/print`,
  tax: '/finance/tax',
};
