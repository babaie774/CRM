import { localized } from '@/shared/i18n/localized';
import type { OrderStatus } from '../hooks/types';
import type { ChipTone } from '@/shared/components/base/Chip';

export const ORDERS_TEXT = localized({
  TITLE: 'سفارش‌ها',
  NEW: 'سفارش تازه',
  EDIT: 'ویرایش سفارش',
  STATUS: 'وضعیت',
  ALL_STATUSES: 'همه وضعیت‌ها',
  NUMBER: 'شماره',
  CONTACT: 'مشتری',
  CONTACT_EMPTY: 'مخاطبی پیدا نشد',
  TOTAL: 'جمع',
  CREATED: 'تاریخ ثبت',
  SOURCE: 'منبع',
  SOURCE_DEAL: 'از معامله',
  SOURCE_MANUAL: 'دستی',
  EMPTY: 'سفارشی با این فیلتر نیست',
  LOAD_ERROR: 'دریافت سفارش‌ها ممکن نشد',
  NOT_FOUND: 'این سفارش پیدا نشد یا به آن دسترسی ندارید',
  ITEMS: 'اقلام سفارش',
  ITEM_DESCRIPTION: 'شرح',
  QUANTITY: 'تعداد',
  UNIT_PRICE: 'قیمت واحد (تومان)',
  LINE_TOTAL: 'جمع ردیف',
  ADD_ITEM: 'افزودن ردیف',
  REMOVE_ITEM: 'حذف ردیف',
  HANDOFF: 'تحویل به (واحد اجرا)',
  NO_HANDOFF: 'هنوز کسی تعیین نشده',
  NOTES: 'توضیح',
  SAVE: 'ذخیره پیش‌نویس',
  CONFIRM: 'تأیید سفارش',
  FULFIL: 'تحویل شد',
  CANCEL: 'لغو سفارش',
  CANCEL_REASON: 'دلیل لغو',
  MAKE_INVOICE: 'صدور فاکتور',
  OPEN_INVOICE: 'دیدن فاکتور',
  OPEN_CONTACT: 'پرونده مشتری',
  DETAILS: 'مشخصات سفارش',
  CONFIRMED_AT: 'تأیید',
  FULFILLED_AT: 'تحویل',
  CANCELLED_AT: 'لغو',
  BACK: 'همه سفارش‌ها',
  NONE: '—',
  COUNT: (count: string) => `${count} سفارش`,
} as const);

export const STATUS_LABELS: Record<OrderStatus, string> = localized({
  draft: 'پیش‌نویس',
  confirmed: 'تأییدشده',
  fulfilled: 'تحویل‌شده',
  cancelled: 'لغوشده',
});

export const STATUS_TONES: Record<OrderStatus, ChipTone> = {
  draft: 'neutral',
  confirmed: 'info',
  fulfilled: 'good',
  cancelled: 'bad',
};
