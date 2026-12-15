import { localized, localizedFunction } from '@/shared/i18n/localized';
import type {
  BillingPeriod,
  ChurnRisk,
  OnboardingStep,
  SubscriptionInvoiceStatus,
  SubscriptionStatus,
  SupportAccessStatus,
} from '@/api';
import type { ChipTone } from '@/shared/components/base/Chip';

/** Subscription labels shared by the vendor panel and the business's own page. */
export const SUBSCRIPTION_STATUS_LABELS: Record<SubscriptionStatus, string> =
  localized({
    trial: 'دوره آزمایشی',
    active: 'فعال',
    past_due: 'سررسید گذشته',
    suspended: 'غیرفعال',
    cancelled: 'لغو شده',
  });

export const SUBSCRIPTION_STATUS_TONES: Record<SubscriptionStatus, ChipTone> = {
  trial: 'info',
  active: 'good',
  past_due: 'warn',
  suspended: 'bad',
  cancelled: 'neutral',
};

export const PERIOD_LABELS: Record<BillingPeriod, string> = localized({
  monthly: 'ماهانه',
  yearly: 'سالانه',
});

export const INVOICE_STATUS_LABELS: Record<SubscriptionInvoiceStatus, string> =
  localized({
    open: 'پرداخت‌نشده',
    paid: 'پرداخت‌شده',
    void: 'باطل',
  });

export const INVOICE_STATUS_TONES: Record<SubscriptionInvoiceStatus, ChipTone> =
  {
    open: 'warn',
    paid: 'good',
    void: 'neutral',
  };

export const RISK_LABELS: Record<ChurnRisk, string> = localized({
  low: 'کم',
  medium: 'متوسط',
  high: 'زیاد',
});

export const RISK_TONES: Record<ChurnRisk, ChipTone> = {
  low: 'good',
  medium: 'warn',
  high: 'bad',
};

export const ONBOARDING_LABELS: Record<OnboardingStep, string> = localized({
  owner_logged_in: 'مالک وارد پنل شده',
  team_invited: 'همکاران اضافه شده‌اند',
  contacts_added: 'اولین مخاطب ثبت شده',
  task_created: 'اولین وظیفه ساخته شده',
  sms_template: 'قالب پیامک ساخته شده',
  first_invoice: 'اولین فاکتور صادر شده',
  setup_installed: 'راه‌اندازی آماده نصب شده',
});

export const SUPPORT_STATUS_LABELS: Record<SupportAccessStatus, string> =
  localized({
    pending: 'در انتظار تأیید',
    approved: 'تأیید شده',
    denied: 'رد شده',
    revoked: 'لغو شده',
    expired: 'تمام شده',
  });

export const SUPPORT_STATUS_TONES: Record<SupportAccessStatus, ChipTone> = {
  pending: 'warn',
  approved: 'good',
  denied: 'neutral',
  revoked: 'neutral',
  expired: 'neutral',
};

/** «۱۲ از ۵۰»: usage against the plan limit. */
export const USAGE_OF = localizedFunction(
  (used: string, limit: string): string => `${used} از ${limit}`
);

export const PACKAGE_LABELS: Record<
  'core' | 'marketing' | 'education' | 'clinic',
  string
> = localized({
  core: 'استاندارد',
  marketing: 'بازاریابی',
  education: 'آموزش',
  clinic: 'کلینیک',
});
