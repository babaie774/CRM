import { localized } from '@/shared/i18n/localized';
import type { CampaignChannel, CampaignStatus } from '../hooks/types';
import type { ChipTone } from '@/shared/components/base/Chip';

export const CAMPAIGN_CHANNEL_LABELS: Record<CampaignChannel, string> =
  localized({
    instagram: 'اینستاگرام',
    website: 'سایت',
    search_ads: 'تبلیغ در جست‌وجو',
    sms: 'پیامک',
    messenger: 'پیام‌رسان',
    outdoor: 'تبلیغات محیطی',
    event: 'رویداد و همایش',
    referral: 'معرفی',
    other: 'سایر',
  });

export const CAMPAIGN_STATUS_LABELS: Record<CampaignStatus, string> = localized(
  {
    draft: 'پیش‌نویس',
    active: 'در جریان',
    paused: 'متوقف',
    ended: 'تمام‌شده',
  }
);

export const CAMPAIGN_STATUS_TONES: Record<CampaignStatus, ChipTone> = {
  draft: 'neutral',
  active: 'good',
  paused: 'warn',
  ended: 'neutral',
};

export const CAMPAIGNS_TEXT = localized({
  TITLE: 'کمپین‌ها',
  NEW: 'کمپین تازه',
  STATUS_FILTER: 'وضعیت',
  ALL: 'همه وضعیت‌ها',
  SEARCH: 'جست‌وجو در نام کمپین',
  EMPTY: 'کمپینی پیدا نشد',
  LOAD_ERROR: 'دریافت کمپین‌ها ممکن نشد',
  NAME: 'نام کمپین',
  CHANNEL: 'کانال تبلیغ',
  STATUS: 'وضعیت',
  STARTS_ON: 'شروع',
  ENDS_ON: 'پایان',
  BUDGET: 'بودجه (تومان)',
  AUDIENCE: 'گروه هدف',
  AUDIENCE_HINT: 'مثلاً دانش‌آموزان پایه دوازدهم تجربی',
  UTM: 'شناسه UTM',
  UTM_HINT:
    'لیدهایی که با utm_campaign برابر این مقدار بیایند، خودکار به این کمپین وصل می‌شوند',
  NOTES: 'یادداشت',
  SAVE: 'ذخیره کمپین',
  SPENT: 'هزینه‌شده',
  LEADS: 'لید',
  VALID: 'لید معتبر',
  CUSTOMERS: 'مشتری',
  CPL: 'هزینه هر لید معتبر',
  CAC: 'هزینه جذب هر مشتری',
  CONVERSION: 'نرخ تبدیل',
  NO_DATA: '—',
  REFERRERS: 'معرف‌های برتر',
  REFERRERS_EMPTY: 'هنوز لیدی با معرف ثبت نشده است',
  REFERRER_LINE: (leads: string, customers: string) =>
    `${leads} لید معرفی کرده، ${customers} مشتری شده‌اند`,
} as const);

export const CAMPAIGN_DETAIL_TEXT = localized({
  BACK: 'بازگشت به کمپین‌ها',
  LOAD_ERROR: 'دریافت کمپین ممکن نشد',
  EDIT: 'ویرایش',
  DELETE: 'حذف',
  DELETE_TITLE: 'حذف کمپین',
  DELETE_MESSAGE: (name: string) =>
    `کمپین «${name}» به سطل بازیافت برود؟ لیدهای آن پیوندشان را نگه می‌دارند.`,
  VIEW_LEADS: 'دیدن لیدهای این کمپین',
  FIGURES: 'نتیجه کمپین',
  SPENT_NOTE: (budget: string) => `از بودجه ${budget}`,
  NO_BUDGET: 'بودجه‌ای ثبت نشده است',
  LEADS_NOTE: (valid: string) => `${valid} لید معتبر یا مشتری‌شده`,
  CUSTOMERS_NOTE: (rate: string) => `نرخ تبدیل ${rate}`,
  CPL_NOTE: 'هزینه‌شده تقسیم بر لید معتبر',
  CAC_NOTE: 'هزینه‌شده تقسیم بر مشتری تازه',
  INFO: 'مشخصات',
  COSTS: 'هزینه‌ها',
  COSTS_EMPTY: 'هنوز هزینه‌ای ثبت نشده است',
  AMOUNT: 'مبلغ (تومان)',
  SPENT_ON: 'تاریخ',
  COST_NOTE: 'شرح',
  ADD_COST: 'ثبت هزینه',
  DELETE_COST: (amount: string) => `حذف هزینه ${amount}`,
  REMOVE: 'حذف',
  PERIOD: 'بازه',
  PERIOD_JOIN: ' تا ',
} as const);
