import type { ChipTone } from '@/shared/components/base/Chip';
import { localized } from '@/shared/i18n/localized';

import type { ChequeDirection, ChequeStatus } from '../hooks/types';

export const CHEQUE_PATHS = {
  list: '/cheques',
  create: '/cheques/new',
  one: (id: string) => `/cheques/${id}`,
  contact: (id: string) => `/contacts/${id}`,
  invoice: (id: string) => `/invoices/${id}`,
};

export const CHEQUE_TEXT = localized({
  TITLE: 'چک‌ها',
  HINT: 'چک‌های دریافتی و پرداختی، سررسیدها و وضعیت هر چک. سه روز پیش از سررسید به مدیران یادآوری می‌شود.',
  NEW: 'چک جدید',
  EDIT_TITLE: 'ویرایش چک',
  LOAD_ERROR: 'اطلاعات بارگیری نشد. صفحه را دوباره باز کنید.',
  NOT_FOUND: 'این چک پیدا نشد.',
  EMPTY: 'هنوز چکی با این فیلترها ثبت نشده است.',
  SEARCH: 'جستجو (شماره صیادی، طرف حساب یا بانک)',
  DIRECTION: 'نوع',
  STATUS: 'وضعیت',
  ALL: 'همه',
  SAYAD: 'شماره صیادی',
  SAYAD_HINT: '۱۶ رقم، روی چک‌های جدید چاپ شده است.',
  SERIAL: 'شماره سریال',
  BANK: 'بانک',
  BRANCH: 'شعبه',
  PARTY: 'طرف حساب',
  PARTY_HINT_RECEIVED: 'صادرکننده چک',
  PARTY_HINT_PAID: 'گیرنده چک',
  AMOUNT: 'مبلغ (تومان)',
  AMOUNT_COLUMN: 'مبلغ',
  ISSUE_DATE: 'تاریخ صدور',
  DUE_DATE: 'تاریخ سررسید',
  CONTACT: 'مخاطب مرتبط',
  CONTACT_EMPTY: 'مخاطبی پیدا نشد.',
  NOTE: 'یادداشت',
  SPENT_TO: 'خرج شده برای',
  SAVE: 'ذخیره',
  CREATE: 'ثبت چک',
  EDIT: 'ویرایش',
  CLOSE_EDIT: 'بستن ویرایش',
  DELETE: 'حذف چک',
  DELETE_CONFIRM: 'این چک به سطل بازیافت می‌رود. ادامه می‌دهید؟',
  LOCKED: 'این چک بسته شده و دیگر ویرایش نمی‌شود.',
  CHANGE_STATUS: 'تغییر وضعیت',
  NEW_STATUS: 'وضعیت جدید',
  SPENT_TO_HINT: 'نام کسی که چک را به او داده‌اید.',
  APPLY_STATUS: 'ثبت وضعیت',
  NO_MOVES: 'از این وضعیت حرکت دیگری ممکن نیست.',
  HISTORY: 'تاریخچه وضعیت',
  REGISTERED: 'ثبت',
  DETAILS: 'مشخصات چک',
  OPEN_INVOICE: 'دیدن فاکتور',
  SUMMARY_OPEN: 'در جریان',
  SUMMARY_OVERDUE: 'سررسید گذشته',
  SUMMARY_DUE_SOON: (days: string) => `سررسید تا ${days} روز آینده`,
  SUMMARY_BOUNCED: 'برگشتی',
  SUMMARY_COUNT: (count: string) => `${count} چک`,
  SIDE_RECEIVED: 'چک‌های دریافتی',
  SIDE_PAID: 'چک‌های پرداختی',
  OVERDUE_TAG: 'گذشته',
  CONTACT_NONE: 'چکی برای این مخاطب ثبت نشده است.',
});

export const DIRECTION_LABELS: Record<ChequeDirection, string> = localized({
  received: 'دریافتی',
  paid: 'پرداختی',
});

export const STATUS_LABELS: Record<ChequeStatus, string> = localized({
  pending: 'در انتظار سررسید',
  deposited: 'خوابانده به حساب',
  cleared: 'پاس شده',
  bounced: 'برگشتی',
  spent: 'خرج شده',
  returned: 'عودت داده شده',
  cancelled: 'باطل شده',
});

export const STATUS_TONES: Record<ChequeStatus, ChipTone> = {
  pending: 'info',
  deposited: 'warn',
  cleared: 'good',
  bounced: 'bad',
  spent: 'neutral',
  returned: 'neutral',
  cancelled: 'neutral',
};

export const SAYAD_LENGTH = 16;
