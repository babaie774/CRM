import type { ActivityType, LifecycleStage } from '@/api';
import type { ChipTone } from '@/shared/components/base/Chip';

export const CONTACTS_TEXT = {
  TITLE: 'مخاطبان',
  NEW: 'مخاطب تازه',
  SEARCH: 'جستجو در نام، تلفن یا ایمیل',
  ALL_STAGES: 'همه مراحل',
  STAGE: 'مرحله',
  NAME: 'نام',
  PHONE: 'تلفن',
  CITY: 'شهر',
  OWNER: 'مسئول',
  LAST_ACTIVITY: 'آخرین تماس',
  EMPTY: 'مخاطبی با این فیلتر پیدا نشد',
  LOAD_ERROR: 'دریافت مخاطبان ممکن نشد',
  TYPE: 'نوع',
  PERSON: 'شخص',
  ORGANIZATION: 'سازمان',
  PHONES: 'تلفن‌ها',
  PHONES_HINT: 'چند شماره را با ویرگول جدا کنید',
  EMAILS: 'ایمیل‌ها',
  SOURCE: 'منبع آشنایی',
  TAGS: 'برچسب‌ها',
  TAGS_HINT: 'با ویرگول جدا کنید',
  DESCRIPTION: 'توضیح',
  SAVE: 'ذخیره',
  EDIT: 'ویرایش',
  DELETE: 'حذف',
  DELETE_TITLE: 'حذف مخاطب',
  DELETE_MESSAGE: (name: string) =>
    `«${name}» به سطل بازیافت می‌رود و از فهرست‌ها برداشته می‌شود.`,
  DETAILS: 'مشخصات',
  TIMELINE: 'سوابق تماس و یادداشت',
  NO_TIMELINE: 'هنوز سابقه‌ای ثبت نشده است',
  LOG: 'ثبت سابقه',
  ACTIVITY_TYPE: 'نوع سابقه',
  SUBJECT: 'موضوع',
  BODY: 'شرح',
  OPEN_TASKS: 'وظایف باز این مخاطب',
  NO_TASKS: 'وظیفه بازی ندارد',
  INVOICES: 'فاکتورها و پیش‌فاکتورها',
  NO_INVOICES: 'سندی ندارد',
  NOT_FOUND: 'این مخاطب پیدا نشد یا به آن دسترسی ندارید',
  NONE: '—',
} as const;

export const STAGE_LABELS: Record<LifecycleStage, string> = {
  lead: 'سرنخ',
  prospect: 'مشتری بالقوه',
  customer: 'مشتری',
  inactive: 'غیرفعال',
};

export const STAGE_TONES: Record<LifecycleStage, ChipTone> = {
  lead: 'info',
  prospect: 'warn',
  customer: 'good',
  inactive: 'neutral',
};

export const ACTIVITY_LABELS: Record<ActivityType, string> = {
  note: 'یادداشت',
  call: 'تماس تلفنی',
  meeting: 'جلسه',
  sms: 'پیامک',
  email: 'ایمیل',
};
