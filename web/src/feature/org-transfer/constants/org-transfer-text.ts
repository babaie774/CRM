import { localized, localizedFunction } from '@/shared/i18n/localized';

export const TRANSFER_TEXT = localized({
  TITLE: 'خروجی و ورود اطلاعات',
  HINT: 'همه‌ی اطلاعات و فایل‌های این سازمان را در یک فایل رمزگذاری‌شده بگیرید و روی همین سرور یا سرور دیگری بارگذاری کنید. فقط مالک سازمان این کار را می‌کند.',
  EXPORT: 'گرفتن خروجی کامل',
  EXPORT_HINT:
    'رمز فایل را جایی امن نگه دارید. بدون آن، فایل باز نمی‌شود و فروشنده هم نمی‌تواند بازش کند.',
  PASSWORD: 'رمز ورود شما',
  PASSPHRASE: 'رمز فایل (دست‌کم ۸ نویسه)',
  PASSPHRASE_AGAIN: 'تکرار رمز فایل',
  PASSPHRASE_MISMATCH: 'رمز فایل و تکرار آن یکی نیستند',
  MAKE_EXPORT: 'ساخت فایل خروجی',
  EXPORT_READY: 'فایل خروجی آماده است',
  DOWNLOAD: 'دانلود فایل',
  DOWNLOAD_NOTE: 'فایل تا ۲۴ ساعت روی سرور می‌ماند و بعد پاک می‌شود.',
  IMPORT: 'ورود اطلاعات از فایل خروجی',
  IMPORT_WARNING:
    'ورود اطلاعات، همه‌ی اطلاعات فعلی این سازمان را پاک می‌کند و اطلاعات فایل را جایگزین آن می‌کند. اول پیش‌نمایش را ببینید.',
  FILE: 'فایل خروجی (.crmx)',
  FILE_REQUIRED: 'اول فایل را انتخاب کنید',
  SHOW_PREVIEW: 'بارگذاری و پیش‌نمایش',
  PREVIEW: 'پیش‌نمایش جایگزینی',
  SOURCE: 'سازمان فایل',
  EXPORTED_AT: 'تاریخ خروجی',
  FILES: 'فایل‌های پیوست',
  USERS: 'کاربران فعال فایل',
  TABLE: 'بخش',
  INCOMING: 'در فایل',
  CURRENT: 'اکنون',
  IGNORED: 'وارد نمی‌شود',
  CANNOT_APPLY:
    'تعداد کاربران فعال فایل از سقف کاربران این سازمان بیشتر است. اول سقف را بیشتر کنید.',
  CONFIRM_TITLE: 'تأیید نهایی',
  CONFIRM_SLUG: 'برای تأیید، شناسه‌ی سازمان را بنویسید',
  CONFIRM_CHECK: 'می‌دانم همه‌ی اطلاعات فعلی پاک می‌شود و این کار برگشت ندارد',
  APPLY: 'جایگزینی اطلاعات',
  CANCEL: 'انصراف',
  DONE: 'اطلاعات جایگزین شد. همه‌ی کاربران باید دوباره وارد شوند.',
  SIGN_IN_AGAIN: 'ورود دوباره',
  OWNER_ONLY: 'فقط مالک سازمان به این صفحه دسترسی دارد.',
});

export const ROWS_AND_FILES = localizedFunction(
  (rows: string, files: string): string => `${rows} ردیف، ${files} فایل`
);

export const USERS_OF = localizedFunction(
  (used: string, limit: string): string => `${used} از سقف ${limit}`
);

export const TYPE_SLUG = localizedFunction(
  (slug: string): string => `شناسه‌ی این سازمان: ${slug}`
);

export const TABLE_COUNT = localizedFunction(
  (count: string): string => `جزئیات ${count} بخش`
);
