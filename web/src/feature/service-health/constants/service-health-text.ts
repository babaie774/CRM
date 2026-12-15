import type { ChipTone } from '@/shared/components/base/Chip';
import { localized } from '@/shared/i18n/localized';

import type { ServiceStateKey } from '../hooks/types';

export const SERVICE_HEALTH_TEXT = localized({
  TITLE: 'سلامت سرویس‌ها',
  HINT: (hours: number) =>
    `وضعیت ${hours} ساعت گذشته. وقتی بیشتر درخواست‌های یک سرویس خطا بدهد، به مدیران اعلان می‌رود.`,
  CHECKED: 'آخرین بررسی',
  CALLS: 'درخواست‌ها',
  FAILED: 'خطا',
  LAST_OK: 'آخرین موفق',
  LAST_FAILED: 'آخرین خطا',
  LAST_ERROR: 'شرح آخرین خطا',
  NEVER: '—',
  LOAD_ERROR: 'وضعیت دریافت نشد',
} as const);

export const SERVICE_NAMES: Record<string, string> = localized({
  sms: 'پیامک',
  telephony: 'تلفن (کلیک برای تماس)',
  messenger: 'پیام‌رسان‌ها',
  webhook: 'وب‌هوک‌ها',
  accounting: 'اتصال حسابداری',
});

export const STATE_LABELS: Record<ServiceStateKey, string> = localized({
  ok: 'سالم',
  warning: 'چند خطا',
  failing: 'از کار افتاده',
  not_set: 'راه‌اندازی نشده',
});

export const STATE_TONES: Record<ServiceStateKey, ChipTone> = {
  ok: 'good',
  warning: 'warn',
  failing: 'bad',
  not_set: 'neutral',
};
