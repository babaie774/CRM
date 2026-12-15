import { localized } from '@/shared/i18n/localized';
import type { InvoiceKind, InvoiceStatus, PaymentMethod } from '@/api';
import type { ChipTone } from '@/shared/components/base/Chip';

export const INVOICES_TEXT = localized({
  TITLE: 'فاکتورها و پیش‌فاکتورها',
  NEW: 'سند تازه',
  KIND: 'نوع سند',
  NUMBER: 'شماره',
  CONTACT: 'مخاطب',
  CONTACT_EMPTY: 'مخاطبی پیدا نشد',
  ISSUE_DATE: 'تاریخ صدور',
  DUE_DATE: 'سررسید',
  TOTAL: 'مبلغ کل',
  BALANCE: 'مانده',
  STATUS: 'وضعیت',
  EMPTY: 'سندی با این فیلتر نیست',
  LOAD_ERROR: 'دریافت اسناد ممکن نشد',
  ITEMS: 'ردیف‌ها',
  ITEM_DESCRIPTION: 'شرح',
  QUANTITY: 'تعداد',
  UNIT_PRICE: 'قیمت واحد (تومان)',
  TAX_RATE: 'مالیات (درصد)',
  ADD_ITEM: 'افزودن ردیف',
  REMOVE_ITEM: 'حذف ردیف',
  NOTES: 'یادداشت',
  SAVE_DRAFT: 'ذخیره پیش‌نویس',
  ISSUE: 'نهایی کردن',
  CONVERT: 'تبدیل به فاکتور',
  PAY: 'ثبت دریافت',
  AMOUNT: 'مبلغ (تومان)',
  METHOD: 'روش پرداخت',
  CANCEL: 'لغو سند',
  CANCEL_REASON: 'دلیل لغو',
  CANCEL_MESSAGE:
    'سند لغوشده دیگر قابل پرداخت نیست. دلیل لغو در سوابق می‌ماند.',
  NOT_FOUND: 'این سند پیدا نشد یا به آن دسترسی ندارید',
  PAID: 'پرداخت‌شده',
  OVERDUE: 'سررسید گذشته',
  ALL: 'همه',
  FILTER_LABEL: 'نوع اسناد',
  SUMMARY_OUTSTANDING: 'مانده طلب',
  SUMMARY_OVERDUE: 'سررسیدگذشته',
  SUMMARY_RECEIVED: 'دریافتی این ماه',
  SUMMARY_QUOTES: 'پیش‌فاکتورهای باز',
  DISCOUNT: 'تخفیف ردیف (تومان)',
  PICK_PRODUCT: 'افزودن کالا یا خدمت از فهرست',
  PICK_PRODUCT_HINT:
    'قیمت از فهرست قیمت ویژه‌ی این مشتری خوانده می‌شود؛ اگر نبود، قیمت پایه.',
  PRODUCT_EMPTY: 'کالایی پیدا نشد',
  NEEDS_APPROVAL: 'منتظر تأیید تخفیف',
  NEEDS_APPROVAL_HINT:
    'تخفیف این سند بیشتر از سقف مجاز کارشناس است. تا مدیر تأیید نکند، نهایی نمی‌شود.',
  APPROVE_DISCOUNT: 'تأیید تخفیف',
  FROM_PRICE_LIST: (name: string, list: string) =>
    `قیمت «${name}» از فهرست «${list}» آمد.`,
  FROM_BASE_PRICE: (name: string) => `قیمت «${name}» قیمت پایه است.`,
  PRICE_EXPIRED: 'اعتبار این قیمت گذشته است؛ پیش از نهایی کردن بررسی کنید.',
  VALID_UNTIL: 'اعتبار پیش‌فاکتور تا',
  EDIT: 'ویرایش پیش‌نویس',
  SUBTOTAL: 'جمع ردیف‌ها',
  DISCOUNT_TOTAL: 'جمع تخفیف',
  TAX_TOTAL: 'جمع مالیات',
  CANCELLED_FOR: 'دلیل لغو',
  SERVICE_CONTACT: 'دریافت‌کننده خدمت',
  VERSION_PANEL: 'نسخه‌ها و نتیجه پیش‌فاکتور',
  VERSION: (version: string) => `نسخه ${version}`,
  PREVIOUS_VERSION: 'نسخه قبلی',
  REVISE: 'ساخت نسخه تازه',
  REVISE_HINT:
    'نسخه تازه یک پیش‌نویس از روی همین پیش‌فاکتور است؛ این نسخه «قدیمی» می‌شود.',
  MARK_SENT: 'ارسال شد',
  MARK_ACCEPTED: 'مشتری پذیرفت',
  MARK_REJECTED: 'مشتری رد کرد',
  INSTALLMENTS: 'اقساط',
  INSTALLMENTS_EMPTY: 'برای این فاکتور قسطی تعریف نشده است.',
  INSTALLMENT_DUE: 'سررسید',
  INSTALLMENT_AMOUNT: 'مبلغ',
  INSTALLMENT_PAID: 'پرداخت‌شده',
  INSTALLMENT_COUNT: 'تعداد اقساط',
  INSTALLMENT_FIRST: 'سررسید قسط اول',
  INSTALLMENT_INTERVAL: 'فاصله اقساط (ماه)',
  INSTALLMENT_PLAN: 'ساخت برنامه اقساط',
  INSTALLMENT_PLAN_HINT:
    'مبلغ کل به این تعداد قسط تقسیم می‌شود و برنامه قبلی جایگزین می‌شود.',
  PAYMENTS: 'دریافت‌های این سند',
  PAYMENTS_EMPTY: 'هنوز دریافتی ثبت نشده است.',
  PAYMENT_DELETE: 'حذف دریافت',
  PAYMENT_DELETE_CONFIRM:
    'این دریافت و سهم آن از همه فاکتورها حذف می‌شود و مانده‌ها دوباره حساب می‌شوند.',
  PAID_AT: 'تاریخ دریافت',
  REFERENCE: 'شماره پیگیری',
  PAYMENT_NOTE: 'توضیح',
  ISSUED_FROM: 'صدور از تاریخ',
  ISSUED_TO: 'صدور تا تاریخ',
  NUMBER_SEARCH: 'شماره سند',
  PAYMENT_LIST: 'دریافت‌ها و پرداخت‌ها',
  STATEMENT: 'صورت‌حساب مشتری',
  PAYMENT_LIST_EMPTY: 'دریافت یا پرداختی پیدا نشد.',
  DIRECTION: 'نوع',
  ALLOCATED: 'تخصیص به فاکتور',
  UNALLOCATED: 'بدون فاکتور',
  FILTER_CONTACT: 'مخاطب',
  STATEMENT_PICK: 'مخاطبی را انتخاب کنید تا صورت‌حساب او نمایش داده شود.',
  STATEMENT_EMPTY: 'برای این مخاطب سندی ثبت نشده است.',
  STATEMENT_DATE: 'تاریخ',
  STATEMENT_DOCUMENT: 'سند',
  STATEMENT_DEBIT: 'بدهکار',
  STATEMENT_CREDIT: 'بستانکار',
  STATEMENT_BALANCE: 'مانده',
  STATEMENT_INVOICE: (number: string) => `فاکتور ${number}`,
  STATEMENT_FINAL: 'مانده نهایی',
  STATEMENT_HINT: 'مانده مثبت یعنی مشتری بدهکار است.',
  OPEN_STATEMENT: 'صورت‌حساب',
} as const);

export const DIRECTION_LABELS: Record<'receipt' | 'refund', string> = localized(
  {
    receipt: 'دریافت',
    refund: 'بازپرداخت',
  }
);

export const ROW_TYPE_LABELS: Record<'invoice' | 'receipt' | 'refund', string> =
  localized({
    invoice: 'فاکتور',
    receipt: 'دریافت',
    refund: 'بازپرداخت',
  });

export const NEW_PAYMENT_TEXT = localized({
  TITLE: 'ثبت دریافت یا بازپرداخت',
  NEW: 'ثبت دریافت یا بازپرداخت',
  REASON: 'علت بازپرداخت',
  ALLOCATIONS: 'تخصیص به فاکتورهای باز',
  LOADING_INVOICES: 'در حال دریافت فاکتورهای باز…',
  NO_OPEN_INVOICES:
    'این مخاطب فاکتور باز ندارد؛ مبلغ به‌صورت تخصیص‌نیافته ثبت می‌شود.',
  FILL: 'کل مانده',
  OVER_ALLOCATED: 'جمع سهم فاکتورها از مبلغ دریافت بیشتر است.',
  SAVE: 'ثبت',
  INVOICE_LINE: (number: string, balance: string) =>
    `فاکتور ${number} — مانده ${balance}`,
  SHARE: (number: string) => `سهم فاکتور ${number} (تومان)`,
  ALLOCATED_TOTAL: (total: string) => `جمع تخصیص: ${total}`,
});

export const PAYMENT_PATHS = {
  list: '/payments',
  create: '/payments/new',
  statement: (contactId?: string, name?: string) =>
    contactId
      ? `/payments/statement?contact=${contactId}&name=${encodeURIComponent(name ?? '')}`
      : '/payments/statement',
  invoice: (id: string) => `/invoices/${id}`,
  contact: (id: string) => `/contacts/${id}`,
};

export const KIND_LABELS: Record<InvoiceKind, string> = localized({
  invoice: 'فاکتور',
  quote: 'پیش‌فاکتور',
});

export const STATUS_LABELS: Record<InvoiceStatus, string> = localized({
  draft: 'پیش‌نویس',
  sent: 'ارسال‌شده',
  accepted: 'پذیرفته',
  rejected: 'ردشده',
  expired: 'منقضی',
  converted: 'تبدیل‌شده',
  revised: 'نسخه قدیمی',
  issued: 'صادرشده',
  partially_paid: 'بخشی پرداخت‌شده',
  paid: 'پرداخت‌شده',
  cancelled: 'لغوشده',
});

export const STATUS_TONES: Record<InvoiceStatus, ChipTone> = {
  draft: 'neutral',
  sent: 'info',
  accepted: 'good',
  rejected: 'bad',
  expired: 'neutral',
  converted: 'good',
  revised: 'neutral',
  issued: 'info',
  partially_paid: 'warn',
  paid: 'good',
  cancelled: 'bad',
};

export const METHOD_LABELS: Record<PaymentMethod, string> = localized({
  card: 'کارتخوان',
  transfer: 'انتقال بانکی',
  cash: 'نقد',
  cheque: 'چک',
  online: 'درگاه آنلاین',
});
