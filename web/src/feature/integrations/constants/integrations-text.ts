import { localized } from '@/shared/i18n/localized';
import type { WebhookDeliveryStatus } from '../hooks/types';
import type { ChipTone } from '@/shared/components/base/Chip';

export const DEVELOPERS_PATH = '/developers';

export const INTEGRATIONS_TEXT = localized({
  TITLE: 'اتصال‌ها و وب‌هوک',
  KEYS: 'کلیدهای API',
  KEYS_HINT:
    'نرم‌افزارهای دیگر با سرآیند x-api-key به API وصل می‌شوند. کلید فقط یک بار نمایش داده می‌شود.',
  NEW_KEY: 'کلید تازه',
  KEY_NAME: 'نام کلید (مثلاً سایت یا حسابداری)',
  CAN_WRITE: 'اجازه ثبت و ویرایش هم داشته باشد',
  READ_ONLY: 'فقط خواندن',
  READ_WRITE: 'خواندن و نوشتن',
  CREATE: 'ساخت',
  NEW_KEY_VALUE: 'این کلید را همین حالا کپی کنید؛ دوباره نمایش داده نمی‌شود:',
  IS_TEST: 'کلید آزمایشی (فقط خواندن، ۷ روز)',
  TEST_KEY: 'آزمایشی',
  SECTIONS: 'بخش‌های مجاز',
  SECTIONS_HINT: 'هیچ بخشی انتخاب نشود یعنی همه بخش‌ها.',
  ALL_SECTIONS: 'همه بخش‌ها',
  DOCS_LINK: 'مستندات API',
  REVOKE: 'باطل کردن',
  REVOKE_LABEL: (name: string) => `باطل کردن کلید ${name}`,
  REVOKED: 'باطل‌شده',
  LAST_USED: 'آخرین استفاده',
  NEVER: 'هنوز استفاده نشده',
  NO_KEYS: 'کلیدی ساخته نشده است',
  WEBHOOKS: 'وب‌هوک‌ها',
  WEBHOOKS_HINT:
    'پس از هر تغییر، رویداد با امضای HMAC-SHA256 (سرآیند x-crm-signature) به این نشانی‌ها فرستاده می‌شود.',
  NEW_WEBHOOK: 'وب‌هوک تازه',
  EDIT_WEBHOOK: 'ویرایش وب‌هوک',
  URL: 'نشانی (https)',
  DESCRIPTION: 'توضیح',
  EVENTS: 'رویدادها',
  ALL_EVENTS: 'همه رویدادها',
  IS_ACTIVE: 'فعال',
  INACTIVE: 'غیرفعال',
  SAVE: 'ذخیره',
  SECRET: 'کلید امضا را نگه دارید؛ دوباره نمایش داده نمی‌شود:',
  SECRET_HINT: (hint: string) => `کلید امضا …${hint}`,
  TEST: 'ارسال آزمایشی',
  ROTATE: 'کلید امضای تازه',
  DELETE: 'حذف',
  DELETE_MESSAGE: (url: string) =>
    `ارسال رویدادها به ${url} قطع و وب‌هوک حذف می‌شود.`,
  EDIT: 'ویرایش',
  DELIVERIES: 'ارسال‌ها',
  DELIVERIES_OF: (url: string) => `ارسال‌های ${url}`,
  NO_WEBHOOKS: 'وب‌هوکی ثبت نشده است',
  NO_DELIVERIES: 'هنوز چیزی فرستاده نشده است',
  EVENT: 'رویداد',
  STATUS: 'وضعیت',
  ATTEMPTS: 'تلاش',
  WHEN: 'زمان',
  ERROR: 'خطا',
  REDELIVER: 'ارسال دوباره',
  LOAD_ERROR: 'دریافت اطلاعات ممکن نشد',
  NONE: '—',
} as const);

export const DELIVERY_LABELS: Record<WebhookDeliveryStatus, string> = localized(
  {
    pending: 'در انتظار',
    sending: 'در حال ارسال',
    succeeded: 'رسید',
    failed: 'ناموفق',
  }
);

export const DELIVERY_TONES: Record<WebhookDeliveryStatus, ChipTone> = {
  pending: 'warn',
  sending: 'info',
  succeeded: 'good',
  failed: 'bad',
};

export const ALL_EVENTS = '*';
export const KEY_NAME_MAX_LENGTH = 80;
export const URL_MAX_LENGTH = 500;
