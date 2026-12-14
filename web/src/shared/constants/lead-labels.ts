import { localized } from '@/shared/i18n/localized';
import type {
  LeadChannel,
  LeadQuality,
  LeadReadiness,
  LeadTimeframe,
} from '@/api';

/** Lead field labels shared by the leads screens and the scoring rules. */
export const LEAD_QUALITY_LABELS: Record<LeadQuality, string> = localized({
  unchecked: 'بررسی‌نشده',
  valid: 'واقعی',
  invalid: 'اطلاعات اشتباه',
  unrelated: 'نامرتبط',
});

export const LEAD_TIMEFRAME_LABELS: Record<LeadTimeframe, string> = localized({
  today: 'امروز',
  next_week: 'هفته آینده',
  next_month: 'ماه آینده',
  unknown: 'نامشخص',
});

export const LEAD_READINESS_LABELS: Record<LeadReadiness, string> = localized({
  needs_info: 'نیازمند اطلاعات',
  comparing: 'در حال مقایسه',
  ready: 'آماده تصمیم',
  no_intent: 'فعلاً بدون قصد خرید',
});

export const LEAD_CHANNEL_LABELS: Record<LeadChannel, string> = localized({
  manual: 'ثبت دستی',
  form: 'فرم سایت',
  api: 'اتصال نرم‌افزاری',
  call: 'تماس تلفنی',
  chat: 'گفت‌وگو و پیام‌رسان',
});
