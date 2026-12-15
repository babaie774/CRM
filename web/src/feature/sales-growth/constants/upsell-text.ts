import { localized } from '@/shared/i18n/localized';
import type { ChipTone } from '@/shared/components/base/Chip';

import type { UpsellOfferStatus } from '../hooks/types';

export const UPSELL_PATHS = {
  offers: '/upsell',
  rules: '/settings/upsell-rules',
  contact: (id: string) => `/contacts/${id}`,
  invoice: (id: string) => `/invoices/${id}`,
};

export const UPSELL_TEXT = localized({
  TITLE: 'پیشنهاد مکمل',
  HINT: 'پیشنهاد ارتقا یا خدمت مکمل پس از خرید. قانون‌ها بعد از پرداخت کامل فاکتور، پیشنهاد را برای مسئول فاکتور می‌سازند؛ از پرونده مشتری هم می‌شود دستی ثبت کرد.',
  MINE: 'پیشنهادهای من',
  ALL: 'همه',
  STATUS: 'وضعیت',
  ANY: 'همه وضعیت‌ها',
  EMPTY: 'پیشنهادی نیست.',
  LOAD_ERROR: 'بارگیری انجام نشد. دوباره امتحان کنید.',
  OFFER: 'پیشنهاد',
  CUSTOMER: 'مشتری',
  OWNER: 'مسئول',
  DUE: 'موعد',
  RULE: 'قانون',
  NEED: 'نیاز مشتری',
  PITCH: 'چه بگوییم',
  FROM_INVOICE: 'فاکتور پرداخت‌شده',
  ACCEPT: 'خرید کرد',
  DECLINE: 'نخواست',
  CLOSE_NOTE: 'یادداشت (اختیاری)',
  CLOSE_TITLE: 'بستن پیشنهاد',
  CLOSE_NOTE_SHOWN: 'یادداشت:',
  CONFIRM: 'ثبت',
  CANCEL: 'انصراف',
  /* rules */
  RULES_TITLE: 'قانون‌های پیشنهاد مکمل',
  RULES_HINT:
    'وقتی فاکتوری که محصول «خریده‌شده» در آن است کامل پرداخت شود، پیشنهاد محصول دوم برای مسئول فاکتور ساخته و به او خبر داده می‌شود.',
  NEW_RULE: 'قانون تازه',
  EDIT: 'ویرایش',
  NAME: 'نام قانون',
  TRIGGER: 'محصول خریده‌شده',
  OFFER_PRODUCT: 'محصول پیشنهادی',
  DELAY: 'چند روز بعد از پرداخت',
  RULE_PITCH: 'متن پیشنهاد برای فروشنده',
  IS_ACTIVE: 'فعال',
  INACTIVE: 'غیرفعال',
  SAVE: 'ذخیره',
  NO_RULES: 'هنوز قانونی ساخته نشده است.',
  CHOOSE: 'انتخاب کنید',
  DAYS_AFTER: (days: string) => `${days} روز بعد از پرداخت`,
  ARROW: (from: string, to: string) => `${from} ← ${to}`,
  /* contact panel */
  PANEL: 'پیشنهاد مکمل',
  ADD: 'ثبت پیشنهاد',
  ADD_TITLE: 'پیشنهاد مکمل برای این مشتری',
  PRODUCT: 'محصول',
  NONE_OPEN: 'پیشنهاد بازی برای این مشتری نیست.',
  ALL_OFFERS: 'همه پیشنهادها',
} as const);

export const UPSELL_STATUS_LABELS: Record<UpsellOfferStatus, string> =
  localized({
    open: 'باز',
    accepted: 'خرید کرد',
    declined: 'نخواست',
  });

export const UPSELL_STATUS_TONES: Record<UpsellOfferStatus, ChipTone> = {
  open: 'info',
  accepted: 'good',
  declined: 'neutral',
};
