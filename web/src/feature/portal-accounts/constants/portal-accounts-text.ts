import { localized } from '@/shared/i18n/localized';
import type { PortalAccountStatus } from '../hooks/types';
import type { ChipTone } from '@/shared/components/base/Chip';

export const PORTAL_ACCOUNTS_TEXT = localized({
  TITLE: 'حساب‌های پورتال مشتری',
  HINT: 'مشتری با لینک دعوت (پیامک) رمز خود را می‌سازد و فقط پرونده خودش، فایل‌ها و فیلدهایی را که برای پورتال علامت زده‌اید می‌بیند. برای دعوت، به صفحه مخاطب بروید.',
  PANEL_TITLE: 'پورتال مشتری',
  PANEL_HINT:
    'لینک ساخت رمز با پیامک برای مشتری فرستاده می‌شود و ۷۲ ساعت اعتبار دارد.',
  FILTER: 'وضعیت',
  ALL: 'همه',
  CONTACT: 'مخاطب',
  PHONE: 'تلفن',
  STATUS: 'وضعیت',
  LAST_LOGIN: 'آخرین ورود',
  INVITE: 'دعوت به پورتال',
  RESEND: 'ارسال دوباره دعوت',
  DISABLE: 'غیرفعال کردن',
  ENABLE: 'فعال کردن',
  SESSIONS: 'نشست‌ها',
  REVOKE: 'خروج از همه دستگاه‌ها',
  ACTION_LABEL: (action: string, name: string) => `${action} ${name}`,
  INVITE_LINK: 'لینک دعوت (فقط همین یک بار نشان داده می‌شود):',
  COPY: 'کپی لینک',
  COPIED: 'کپی شد',
  DONE: 'بستن',
  INVITE_EXPIRES: 'اعتبار دعوت تا',
  SESSIONS_TITLE: (name: string) => `نشست‌های ${name}`,
  DEVICE: 'دستگاه',
  LAST_USED: 'آخرین استفاده',
  NO_SESSIONS: 'نشست فعالی ندارد',
  NO_ACCOUNT: 'این مخاطب هنوز به پورتال دعوت نشده است.',
  EMPTY: 'هنوز کسی به پورتال دعوت نشده است',
  LOAD_ERROR: 'دریافت حساب‌های پورتال ممکن نشد',
  NEVER: 'هنوز وارد نشده',
  UNKNOWN_DEVICE: 'دستگاه نامشخص',
} as const);

export const STATUS_LABELS: Record<PortalAccountStatus, string> = localized({
  invited: 'دعوت‌شده',
  active: 'فعال',
  disabled: 'غیرفعال',
});

export const STATUS_TONES: Record<PortalAccountStatus, ChipTone> = {
  invited: 'warn',
  active: 'good',
  disabled: 'neutral',
};
