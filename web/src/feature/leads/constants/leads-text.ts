import { localized } from '@/shared/i18n/localized';
import type { LeadHistoryKind, LeadStatus } from '../hooks/types';
import type { ChipTone } from '@/shared/components/base/Chip';

export {
  LEAD_CHANNEL_LABELS,
  LEAD_QUALITY_LABELS,
  LEAD_READINESS_LABELS,
  LEAD_TIMEFRAME_LABELS,
} from '@/shared/constants/lead-labels';

export type LeadView =
  'open' | 'unassigned' | 'review' | 'mine' | 'converted' | 'lost' | 'all';

/** Agents see only their own leads, so the queue tabs are for managers. */
export const LEAD_VIEW_TABS: {
  view: LeadView;
  label: string;
  isManagerOnly?: boolean;
}[] = localized([
  { view: 'open', label: 'تازه' },
  { view: 'unassigned', label: 'بدون کارشناس', isManagerOnly: true },
  { view: 'review', label: 'نیازمند بررسی', isManagerOnly: true },
  { view: 'mine', label: 'لیدهای من', isManagerOnly: true },
  { view: 'converted', label: 'مشتری‌شده' },
  { view: 'lost', label: 'منصرف‌شده' },
  { view: 'all', label: 'همه' },
]);

export const LEADS_TEXT = localized({
  TITLE: 'لیدها',
  NEW: 'لید تازه',
  TRANSFER: 'انتقال لیدها',
  VIEWS_LABEL: 'نمای فهرست لیدها',
  CAMPAIGN_FILTER: 'کمپین',
  ALL_CAMPAIGNS: 'همه کمپین‌ها',
  EMPTY: 'لیدی در این فهرست نیست',
  LOAD_ERROR: 'دریافت لیدها ممکن نشد',
  NO_OWNER: 'بدون کارشناس',
  NO_SOURCE: 'منبع نامشخص',
  RETURNING: 'مراجعه دوباره',
  SCORE: (score: string) => `امتیاز ${score}`,
  CREATED_AT: 'تاریخ ثبت',
  CONTACT_MODE: 'شخص',
  EXISTING_CONTACT: 'مخاطب موجود',
  NEW_PERSON: 'شخص تازه',
  CONTACT: 'مخاطب',
  CONTACT_EMPTY: 'مخاطبی پیدا نشد',
  NAME: 'نام و نام خانوادگی',
  PHONE: 'شماره موبایل',
  PHONE_HINT: 'اگر این شماره قبلاً ثبت شده باشد، لید به همان مخاطب وصل می‌شود',
  EMAIL: 'ایمیل',
  SOURCE: 'منبع آشنایی',
  CITY: 'شهر',
  TOPIC: 'موضوع یا رشته',
  TOPIC_HINT: 'برای سپردن به کارشناس همان حوزه',
  NEED: 'نیاز مشتری',
  SAVE: 'ثبت لید',
  FROM_USER: 'از کارشناس',
  TO_USER: 'به کارشناس',
  TO_QUEUE: 'صف بدون کارشناس',
  REASON: 'علت',
  TRANSFER_HINT: 'همه لیدهای باز این کارشناس (تا ۲۰۰ لید) منتقل می‌شوند',
  TRANSFER_DONE: (count: string) => `${count} لید منتقل شد`,
  DO_TRANSFER: 'انتقال',
} as const);

export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = localized({
  new: 'تازه',
  awaiting_call: 'در انتظار تماس',
  responded: 'پاسخ‌داده',
  needs_review: 'نیازمند بررسی',
  invalid: 'نامعتبر',
  converted: 'مشتری شد',
  lost: 'منصرف شد',
});

export const LEAD_STATUS_TONES: Record<LeadStatus, ChipTone> = {
  new: 'info',
  awaiting_call: 'warn',
  responded: 'neutral',
  needs_review: 'warn',
  invalid: 'bad',
  converted: 'good',
  lost: 'bad',
};

export const LEAD_HISTORY_LABELS: Record<LeadHistoryKind, string> = localized({
  created: 'ثبت لید',
  status: 'تغییر وضعیت',
  assigned: 'سپردن به کارشناس',
  reclaimed: 'بازگشت به صف',
  reactivated: 'بازفعال‌سازی',
});

export const LEAD_DETAIL_TEXT = localized({
  BACK: 'بازگشت به لیدها',
  LOAD_ERROR: 'دریافت لید ممکن نشد',
  INFO: 'مشخصات',
  CONTACT: 'مخاطب',
  STATUS: 'وضعیت',
  QUALITY: 'کیفیت',
  CHANNEL: 'راه ورود',
  SOURCE: 'منبع',
  CAMPAIGN: 'کمپین',
  UTM: 'برچسب تبلیغ',
  OWNER: 'کارشناس',
  ASSIGNED_AT: 'سپرده‌شده در',
  FIRST_RESPONSE: 'اولین پاسخ',
  NOT_YET: 'هنوز نه',
  SCORE: 'امتیاز',
  SCORE_NOTE: (manual: string, auto: string) =>
    `دستی ${manual} · خودکار ${auto}`,
  LOST_REASON: 'علت انصراف',
  REFERRER: 'معرف',
  NEEDS: 'نیاز و آمادگی',
  EDIT: 'ویرایش',
  SAVE: 'ذخیره',
  NEED: 'نیاز مشتری',
  TOPIC: 'موضوع یا رشته',
  CITY: 'شهر',
  BUDGET: 'بودجه (تومان)',
  TIMEFRAME: 'زمان احتمالی خرید',
  READINESS: 'آمادگی خرید',
  MANUAL_SCORE: 'امتیاز دستی',
  MANUAL_SCORE_HINT: 'خالی بگذارید تا امتیاز خودکار حساب شود',
  OBJECTIONS: 'موانع خرید',
  OBJECTIONS_HINT: 'هر مورد در یک خط، مثلاً قیمت بالا',
  NOT_SET: 'ثبت نشده',
  NONE: '—',
  CHANGE_STATUS: 'تغییر وضعیت',
  NEW_STATUS: 'وضعیت تازه',
  NOTE: 'توضیح',
  REOPEN_HINT: 'برای بازگشایی لید بسته، توضیح لازم است',
  APPLY: 'ثبت وضعیت',
  ASSIGN: 'سپردن به کارشناس',
  TAKE: 'برداشتن لید',
  ASSIGN_TO: 'کارشناس',
  ASSIGN_REASON: 'علت انتقال',
  ASSIGN_REASON_HINT: 'وقتی لید از کارشناس دیگری گرفته می‌شود لازم است',
  DO_ASSIGN: 'سپردن',
  HISTORY: 'تاریخچه',
  NO_HISTORY: 'تاریخچه‌ای ثبت نشده است',
  SYSTEM: 'سیستم',
  LOG_CALL_HINT:
    'تماس یا پیامی که در صفحه مخاطب برای این لید ثبت شود، اولین پاسخ حساب می‌شود',
} as const);

export const LOST_REASONS_TEXT = localized({
  TITLE: 'علت‌های انصراف',
  HINT: 'فهرستی که هنگام بستن لید به‌عنوان «منصرف شد» انتخاب می‌شود و در گزارش‌ها می‌آید',
  NEW: 'علت تازه',
  LABEL: 'عنوان',
  ORDER: 'ترتیب',
  IS_ACTIVE: 'قابل انتخاب',
  SAVE: 'ذخیره',
  EDIT: 'ویرایش',
  DELETE: 'حذف',
  DELETE_TITLE: 'حذف علت انصراف',
  DELETE_MESSAGE: (label: string) =>
    `«${label}» از فهرست حذف شود؟ لیدهایی که این علت را دارند آن را نگه می‌دارند.`,
  EMPTY: 'هنوز علتی تعریف نشده است',
  LOAD_ERROR: 'دریافت فهرست ممکن نشد',
  INACTIVE: 'غیرفعال',
  EDIT_LABEL: (label: string) => `ویرایش ${label}`,
  DELETE_LABEL: (label: string) => `حذف ${label}`,
} as const);
