import type { ChipTone } from '@/shared/components/base/Chip';
import { localized } from '@/shared/i18n/localized';

import type {
  CoverageStatus,
  InsuranceLinkMode,
  InsurerKind,
  PrescriptionStatus,
} from '../hooks/types';

export const CLINIC_INSURANCE_TEXT = localized({
  COVERAGE: 'استعلام بیمه',
  COVERAGE_EMPTY: 'هنوز استعلامی ثبت نشده است.',
  INSURER: 'بیمه',
  NATIONAL_CODE: 'کد ملی بیمار',
  NATIONAL_CODE_HINT:
    'خالی بماند، کد ملی ثبت‌شده در پرونده مخاطب استفاده می‌شود.',
  CHECK: 'استعلام',
  SAVE_RESULT: 'ثبت نتیجه',
  MANUAL_HINT:
    'اتصال خودکار بیمه تنظیم نشده است. پوشش را در سامانه بیمه ببینید و نتیجه را اینجا ثبت کنید.',
  BRIDGE_HINT: 'استعلام از راه واسط بیمه انجام می‌شود.',
  IS_COVERED: 'بیمار پوشش دارد',
  PLAN: 'نوع یا طرح بیمه',
  COVER_PERCENT: 'درصد پوشش',
  VALID_UNTIL: 'اعتبار تا',
  NOTE: 'یادداشت',
  MANUAL_TAG: 'ثبت دستی',
  LOAD_ERROR: 'اطلاعات بارگیری نشد. صفحه را دوباره باز کنید.',
  PRESCRIPTIONS: 'نسخه الکترونیک',
  PRESCRIPTIONS_EMPTY: 'هنوز نسخه‌ای نوشته نشده است.',
  PRESCRIPTIONS_HIDDEN:
    'نسخه‌ها فقط برای اعضای دارای دسترسی بالینی دیده می‌شوند.',
  NEW_PRESCRIPTION: 'نسخه جدید',
  DOCTOR_CODE: 'شماره نظام پزشکی',
  ITEMS: 'اقلام نسخه',
  ITEM_NAME: 'نام دارو یا خدمت',
  ITEM_CODE: 'کد ملی دارو یا خدمت',
  DOSE: 'مقدار مصرف',
  QUANTITY: 'تعداد',
  INSTRUCTIONS: 'دستور مصرف',
  ADD_ITEM: 'افزودن قلم',
  REMOVE_ITEM: 'حذف این قلم',
  ITEM_NUMBER: (index: string) => `قلم ${index}`,
  SAVE: 'ذخیره پیش‌نویس',
  CANCEL: 'انصراف',
  EDIT: 'ویرایش',
  DELETE: 'حذف',
  DELETE_CONFIRM: 'این نسخه حذف شود؟',
  SEND: 'ثبت در سامانه بیمه',
  TRACKING_CODE: 'کد رهگیری از سامانه بیمه',
  REGISTER: 'ثبت با این کد',
  TRACKING: (code: string) => `کد رهگیری: ${code}`,
  BY_DOCTOR: (name: string) => `پزشک: ${name}`,
  ONLY_DOCTOR: 'فقط پزشک این ویزیت نسخه می‌نویسد.',
  LINK_TITLE: 'اتصال بیمه',
  LINK_HINT:
    'دسترسی به سامانه‌های بیمه فقط به نرم‌افزارهای تأییدشده داده می‌شود. اگر شرکت واسط یا سرویس خودتان این دسترسی را دارد، نشانی آن را بدهید؛ وگرنه کار دستی انجام می‌شود.',
  MODE: 'روش کار',
  BASE_URL: 'نشانی واسط بیمه',
  CENTER_CODE: 'کد مرکز درمانی',
  API_TOKEN: 'توکن واسط',
  SAVED_SECRET: 'ذخیره شده؛ برای تغییر، مقدار تازه بنویسید.',
  LAST_ERROR: (error: string) => `آخرین خطا: ${error}`,
  SAVE_LINK: 'ذخیره اتصال',
});

export const INSURER_LABELS: Record<InsurerKind, string> = localized({
  tamin: 'تأمین اجتماعی',
  salamat: 'بیمه سلامت',
  armed_forces: 'نیروهای مسلح',
  supplementary: 'بیمه تکمیلی',
  none: 'آزاد (بدون بیمه)',
});

export const MODE_LABELS: Record<InsuranceLinkMode, string> = localized({
  manual: 'دستی',
  http_json: 'واسط بیمه (خودکار)',
});

export const COVERAGE_LABELS: Record<CoverageStatus, string> = localized({
  covered: 'پوشش دارد',
  not_covered: 'پوشش ندارد',
  failed: 'خطا در استعلام',
});

export const COVERAGE_TONES: Record<CoverageStatus, ChipTone> = {
  covered: 'good',
  not_covered: 'warn',
  failed: 'bad',
};

export const PRESCRIPTION_LABELS: Record<PrescriptionStatus, string> =
  localized({
    draft: 'پیش‌نویس',
    registered: 'ثبت شده',
    failed: 'ثبت نشد',
  });

export const PRESCRIPTION_TONES: Record<PrescriptionStatus, ChipTone> = {
  draft: 'neutral',
  registered: 'good',
  failed: 'bad',
};
