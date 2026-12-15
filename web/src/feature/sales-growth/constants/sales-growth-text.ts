import { localized } from '@/shared/i18n/localized';
import type { ChipTone } from '@/shared/components/base/Chip';

import type {
  CommissionRole,
  CommissionStatus,
  DiscountKind,
  DiscountStatus,
  LoyaltyReason,
} from '../hooks/types';

export const COMMON_TEXT = localized({
  ALL: 'همه',
  CHOOSE: 'انتخاب کنید',
  NO_VALUE: '—',
  CONTACT: 'مخاطب',
  NO_CONTACT: 'مخاطبی پیدا نشد.',
  STATUS: 'وضعیت',
} as const);

export const DISCOUNT_TEXT = localized({
  TITLE: 'کدهای تخفیف',
  HINT: 'کدی که کارشناس بیش از سقف مجاز بسازد، تا تأیید مدیر فعال نمی‌شود.',
  LOAD_ERROR: 'کدها دریافت نشد. دوباره تلاش کنید.',
  EMPTY: 'هنوز کدی ساخته نشده است.',
  NEW: 'کد تازه',
  CHECK: 'بررسی کد برای مشتری',
  CODE: 'کد',
  CODE_HINT: 'حروف بزرگ انگلیسی، عدد، خط تیره',
  NAME: 'عنوان',
  KIND: 'نوع',
  VALUE_PERCENT: 'درصد تخفیف',
  VALUE_AMOUNT: 'مبلغ تخفیف (تومان)',
  STARTS_ON: 'از تاریخ',
  ENDS_ON: 'تا تاریخ',
  MAX_USES: 'سقف دفعات استفاده',
  MIN_AMOUNT: 'حداقل مبلغ خرید (تومان)',
  EMPTY_HINT: 'خالی یعنی بدون محدودیت',
  ONLY_FOR: 'فقط برای این مخاطب (اختیاری)',
  SAVE: 'ساخت کد',
  VALUE: 'تخفیف',
  USES: 'استفاده',
  VALID: 'اعتبار',
  CREATED_BY: 'سازنده',
  ACTIONS: 'کار',
  APPROVE: 'تأیید',
  REJECT: 'رد',
  ARCHIVE: 'بایگانی',
  AMOUNT: 'مبلغ خرید (تومان)',
  RUN_CHECK: 'بررسی',
  REDEEM: 'ثبت استفاده',
  CHECK_RESULT: (discount: string, payable: string) =>
    `تخفیف: ${discount} · قابل پرداخت: ${payable}`,
  REDEEMED: 'استفاده از کد ثبت شد.',
  USES_OF: (used: string, max: string | null) =>
    max ? `${used} از ${max}` : used,
  PERCENT: (value: string) => `${value}٪`,
} as const);

export const DISCOUNT_KIND_LABELS: Record<DiscountKind, string> = localized({
  percent: 'درصدی',
  amount: 'مبلغ ثابت',
});

export const DISCOUNT_STATUS_LABELS: Record<DiscountStatus, string> = localized(
  {
    active: 'فعال',
    pending: 'در انتظار تأیید',
    rejected: 'رد شده',
    archived: 'بایگانی',
  }
);

export const DISCOUNT_STATUS_TONES: Record<DiscountStatus, ChipTone> = {
  active: 'good',
  pending: 'warn',
  rejected: 'bad',
  archived: 'neutral',
};

export const COMMISSION_TEXT = localized({
  TITLE: 'پورسانت‌ها',
  HINT: 'پورسانت مسئول معامله هنگام برد خودکار ساخته می‌شود؛ سهم همکار یا معرف را مدیر اضافه می‌کند.',
  LOAD_ERROR: 'پورسانت‌ها دریافت نشد. دوباره تلاش کنید.',
  EMPTY: 'پورسانتی ثبت نشده است.',
  NEW: 'افزودن سهم',
  DEAL: 'معامله',
  ROLE: 'نقش',
  PAYEE: 'دریافت‌کننده',
  USER: 'کاربر',
  REFERRER_NAME: 'نام معرف',
  PERCENT: 'درصد (خالی = درصد پیش‌فرض)',
  BASE: 'مبلغ معامله',
  AMOUNT: 'پورسانت',
  SAVE: 'افزودن',
  NEXT: 'تغییر وضعیت',
  PERCENT_OF: (percent: string) => `${percent}٪`,
} as const);

export const COMMISSION_ROLE_LABELS: Record<CommissionRole, string> = localized(
  {
    owner: 'مسئول معامله',
    assist: 'همکار',
    referrer: 'معرف',
  }
);

export const COMMISSION_STATUS_LABELS: Record<CommissionStatus, string> =
  localized({
    pending: 'در انتظار',
    approved: 'تأیید شده',
    paid: 'پرداخت شده',
    cancelled: 'لغو شده',
  });

export const COMMISSION_STATUS_TONES: Record<CommissionStatus, ChipTone> = {
  pending: 'warn',
  approved: 'info',
  paid: 'good',
  cancelled: 'neutral',
};

/** Same order rules as the backend. */
export const COMMISSION_NEXT: Record<CommissionStatus, CommissionStatus[]> = {
  pending: ['approved', 'cancelled'],
  approved: ['paid', 'cancelled'],
  paid: [],
  cancelled: [],
};

export const COMMISSION_ACTION_LABELS: Record<CommissionStatus, string> =
  localized({
    pending: '',
    approved: 'تأیید',
    paid: 'پرداخت شد',
    cancelled: 'لغو',
  });

export const LOYALTY_TEXT = localized({
  TITLE: 'باشگاه مشتریان',
  HINT: 'مشتری با هر پرداخت امتیاز می‌گیرد و با رسیدن به حد هر سطح، به آن سطح می‌رود.',
  OFF: 'باشگاه مشتریان خاموش است. در تنظیمات فروش، مبلغ هر امتیاز را تعیین کنید.',
  TOP: 'بیشترین امتیازها',
  EMPTY_TOP: 'هنوز کسی امتیاز نگرفته است.',
  LOOKUP: 'امتیاز یک مخاطب',
  POINTS: 'امتیاز',
  TIER: 'سطح',
  NEXT_TIER: (name: string, left: string) => `${left} امتیاز تا سطح ${name}`,
  HISTORY: 'سابقه امتیاز',
  NO_HISTORY: 'سابقه‌ای نیست.',
  REASON: 'علت',
  DATE: 'تاریخ',
  NOTE: 'توضیح',
  ADJUST: 'تغییر دستی امتیاز',
  ADJUST_POINTS: 'امتیاز (منفی برای کم کردن)',
  SAVE_ADJUST: 'ثبت',
  NO_TIER: 'بدون سطح',
} as const);

export const LOYALTY_REASON_LABELS: Record<LoyaltyReason, string> = localized({
  payment: 'پرداخت',
  refund: 'برگشت پرداخت',
  manual: 'دستی',
});

export const SETTINGS_TEXT = localized({
  TITLE: 'تنظیمات تخفیف، پورسانت و باشگاه',
  LOAD_ERROR: 'تنظیمات دریافت نشد. دوباره تلاش کنید.',
  DISCOUNTS: 'تأیید کد تخفیف',
  APPROVAL_PERCENT: 'تأیید مدیر لازم است از این درصد به بالا',
  APPROVAL_AMOUNT: 'تأیید مدیر لازم است از این مبلغ به بالا (تومان)',
  EMPTY_HINT: 'خالی یعنی بدون نیاز به تأیید',
  COMMISSIONS: 'درصد پورسانت',
  OWNER_PERCENT: 'مسئول معامله (درصد)',
  ASSIST_PERCENT: 'همکار (درصد)',
  REFERRER_PERCENT: 'معرف (درصد)',
  LOYALTY: 'باشگاه مشتریان',
  RIALS_PER_POINT: 'هر چند تومان پرداخت = یک امتیاز',
  LOYALTY_OFF_HINT: 'خالی یعنی باشگاه خاموش',
  TIERS: 'سطح‌ها',
  TIER_NAME: 'نام سطح',
  TIER_POINTS: 'از امتیاز',
  ADD_TIER: 'افزودن سطح',
  REMOVE_TIER: 'حذف سطح',
  SAVE: 'ذخیره تنظیمات',
  SAVED: 'تنظیمات ذخیره شد.',
} as const);
