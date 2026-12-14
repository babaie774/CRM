import { localized } from '@/shared/i18n/localized';
import type { MessageChannel, MessageStatus } from '@/api';
import type { ChipTone } from '@/shared/components/base/Chip';

export const MESSAGES_TEXT = localized({
  TITLE: 'پیام‌ها',
  TABS_LABEL: 'بخش‌های پیام',
  TEMPLATES_TAB: 'قالب‌ها',
  LOG_TAB: 'سابقه ارسال',
  NEW_TEMPLATE: 'قالب تازه',
  EDIT_TEMPLATE: 'ویرایش قالب',
  NAME: 'نام قالب',
  CHANNEL: 'کانال',
  SUBJECT: 'موضوع ایمیل',
  BODY: 'متن پیام',
  BODY_HINT:
    'برای جای خالی از {{name}} یا {{date}} استفاده کنید؛ name از نام مخاطب پر می‌شود',
  ACTIVE: 'فعال',
  SAVE: 'ذخیره',
  EDIT: 'ویرایش',
  DELETE: 'حذف',
  DELETE_CONFIRM: 'این قالب حذف شود؟',
  PLACEHOLDERS: 'جای خالی‌ها',
  INACTIVE: 'غیرفعال',
  EMPTY_TEMPLATES: 'هنوز قالبی ساخته نشده است',
  EMPTY_LOG: 'هنوز پیامی فرستاده نشده است',
  LOAD_ERROR: 'دریافت اطلاعات ممکن نشد',
  RECIPIENT: 'گیرنده',
  MANAGERS_ONLY: 'ساخت و ویرایش قالب با مدیر است',
} as const);

export const CHANNEL_LABELS: Record<MessageChannel, string> = localized({
  sms: 'پیامک',
  email: 'ایمیل',
});

export const STATUS_LABELS: Record<MessageStatus, string> = localized({
  queued: 'در صف ارسال',
  sending: 'در حال ارسال',
  sent: 'ارسال شد',
  failed: 'ناموفق',
  skipped: 'فقط ثبت شد',
});

export const STATUS_TONES: Record<MessageStatus, ChipTone> = {
  queued: 'info',
  sending: 'info',
  sent: 'good',
  failed: 'bad',
  skipped: 'neutral',
};
