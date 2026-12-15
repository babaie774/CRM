import { localized } from '@/shared/i18n/localized';

export const SECURITY_TEXT = localized({
  TITLE: 'امنیت و نگهداری اطلاعات',
  LOAD_ERROR: 'تنظیمات امنیتی دریافت نشد',
  TWO_FACTOR: 'ورود دومرحله‌ای من',
  TWO_FACTOR_HINT:
    'بعد از رمز عبور، کد ۶ رقمی برنامه‌ی تأیید هویت گوشی (مثل Google Authenticator) هم خواسته می‌شود.',
  STATUS_ON: 'روشن',
  STATUS_OFF: 'خاموش',
  REQUIRED_FOR_ME:
    'سازمان شما ورود دومرحله‌ای را برای نقش شما الزامی کرده است.',
  START_SETUP: 'راه‌اندازی',
  SETUP_STEP1:
    '۱. این کلید را در برنامه‌ی تأیید هویت وارد کنید یا لینک را روی گوشی باز کنید.',
  SECRET: 'کلید',
  LINK: 'لینک افزودن به برنامه',
  SETUP_STEP2: '۲. کدی که برنامه نشان می‌دهد را وارد کنید.',
  CODE: 'کد ۶ رقمی',
  ENABLE: 'روشن کردن',
  DISABLE: 'خاموش کردن',
  DISABLE_HINT: 'برای خاموش کردن، رمز عبور خود را وارد کنید.',
  PASSWORD: 'رمز عبور',
  POLICY: 'سیاست امنیت و نگهداری اطلاعات سازمان',
  POLICY_HINT:
    'مدت نگهداری را خالی بگذارید تا اطلاعات تا همیشه بماند. اطلاعات قدیمی‌تر هر شب پاک می‌شود.',
  REQUIRE_MANAGERS: 'ورود دومرحله‌ای برای مالک و مدیران الزامی باشد',
  AUDIT_KEEP: 'نگهداری گزارش کارهای کاربران (روز)',
  MESSAGE_KEEP: 'نگهداری سابقه‌ی پیام‌های ارسالی (روز)',
  KEEP_RANGE: (min: string, max: string) => `بین ${min} تا ${max} روز`,
  FIXED_RULES: 'قانون‌های ثابت',
  TRASH_KEEP: (days: string) =>
    `رکوردهای حذف‌شده ${days} روز در سطل بازیافت می‌مانند و تا آن زمان بازیابی می‌شوند.`,
  BACKUP_KEEP: (days: string) =>
    `پشتیبان‌های روزانه ${days} روز نگه داشته می‌شوند.`,
  ONLY_OWNER: 'فقط مالک سازمان می‌تواند این سیاست را تغییر دهد.',
  SAVE: 'ذخیره',
  BANNER: 'سازمان شما ورود دومرحله‌ای را الزامی کرده است. آن را روشن کنید.',
  BANNER_LINK: 'راه‌اندازی ورود دومرحله‌ای',
} as const);

/** Password, signed-in devices and the security log (12.08, 12.10). */
export const ACCOUNT_TEXT = localized({
  PASSWORD: 'تغییر رمز عبور',
  CURRENT: 'رمز فعلی',
  NEW: 'رمز تازه',
  REPEAT: 'تکرار رمز تازه',
  NEW_HINT: 'دست‌کم ۸ نویسه.',
  MISMATCH: 'رمز تازه و تکرار آن یکی نیستند.',
  SAVE: 'تغییر رمز',
  SAVED: 'رمز عبور تغییر کرد.',
  SESSIONS: 'دستگاه‌های واردشده',
  SESSIONS_HINT:
    'اگر دستگاهی را نمی‌شناسید، آن را خارج کنید و رمز عبور را عوض کنید.',
  THIS_DEVICE: 'همین دستگاه',
  UNKNOWN_DEVICE: 'دستگاه ناشناخته',
  LAST_USED: (time: string) => `آخرین استفاده ${time}`,
  SIGNED_IN: (time: string) => `ورود ${time}`,
  REVOKE: 'خارج کردن',
  LOG: 'گزارش امنیتی سازمان',
  LOG_HINT: 'ورودها، ورودهای ناموفق، خروج‌ها و خروجی گرفتن از اطلاعات.',
  LOG_EMPTY: 'رویدادی ثبت نشده است.',
  UNKNOWN_USER: 'کاربر ناشناس',
} as const);

export const SECURITY_ACTION_LABELS: Record<string, string> = localized({
  login: 'ورود',
  login_failed: 'ورود ناموفق',
  logout: 'خروج',
  export: 'خروجی گرفتن',
});
