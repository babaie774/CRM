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
} as const);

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
