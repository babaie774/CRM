import { localized, localizedFunction } from '@/shared/i18n/localized';

export const AUDIT_TEXT = localized({
  HISTORY: 'تاریخچه تغییرات',
  EMPTY: 'هنوز تغییری ثبت نشده است.',
  LOAD_ERROR: 'دریافت تاریخچه ممکن نشد.',
  SYSTEM: 'سیستم',
  EMPTY_VALUE: 'خالی',
  SECURITY_LOG: 'گزارش رویدادهای امنیتی',
  SECURITY_HINT:
    'ورودها، ورودهای ناموفق، خروج‌ها و خروجی‌گرفتن از اطلاعات. مدت نگهداری را در سیاست امنیتی تعیین کنید.',
  WHEN: 'زمان',
  WHO: 'کاربر',
  EVENT: 'رویداد',
  IP: 'نشانی IP',
});

export const CHANGE_LINE = localizedFunction(
  (field: string, from: string, to: string) => `${field}: ${from} ← ${to}`
);

export const ACTION_LABELS = localized({
  create: 'ساخته شد',
  update: 'ویرایش شد',
  delete: 'حذف شد',
  restore: 'بازگردانده شد',
  merge: 'ادغام شد',
  login: 'ورود',
  login_failed: 'ورود ناموفق',
  logout: 'خروج',
  export: 'خروجی گرفته شد',
});

/** Names of stored fields, so a change reads in words. */
export const FIELD_LABELS: Record<string, string> = localized({
  name: 'نام',
  type: 'نوع',
  title: 'عنوان',
  phones: 'شماره‌ها',
  emails: 'ایمیل‌ها',
  city: 'شهر',
  address: 'نشانی',
  source: 'منبع',
  tags: 'برچسب‌ها',
  roles: 'نقش‌ها',
  status: 'وضعیت',
  priority: 'اولویت',
  description: 'توضیح',
  notes: 'یادداشت',
  value: 'ارزش',
  probability: 'احتمال موفقیت',
  expectedCloseDate: 'تاریخ احتمالی نهایی‌شدن',
  competitors: 'رقبا',
  stageId: 'مرحله',
  pipelineId: 'قیف فروش',
  ownerUserId: 'مسئول',
  assigneeUserId: 'مسئول',
  lifecycleStage: 'مرحله مشتری',
  organizationId: 'سازمان',
  jobTitle: 'سمت',
  nationalId: 'کد ملی',
  birthDate: 'تاریخ تولد',
  hasMarketingConsent: 'رضایت پیام تبلیغاتی',
  isDoNotContact: 'منع تماس',
  dueAt: 'موعد',
  dueDate: 'سررسید',
  total: 'مبلغ کل',
  amount: 'مبلغ',
});
