export const PORTAL_MESSAGES = {
  NOTICES_LOADED: 'اعلان‌های شما',
  NOTICES_READ: 'اعلان‌ها خوانده شدند',
  ACCOUNTS_LOADED: 'فهرست حساب‌های پورتال دریافت شد',
  ACCOUNT_INVITED: 'دعوت‌نامه پورتال ساخته و پیامک شد',
  ACCOUNT_UPDATED: 'حساب پورتال به‌روز شد',
  ACCOUNT_NOT_FOUND: 'حساب پورتال پیدا نشد',
  ACCOUNT_EXISTS: 'این مخاطب از قبل حساب پورتال دارد',
  CONTACT_NOT_FOUND: 'مخاطب پیدا نشد',
  CONTACT_NO_PHONE: 'مخاطب شماره موبایل ندارد',
  PHONE_TAKEN: 'این شماره برای مخاطب دیگری در پورتال ثبت شده است',
  SESSIONS_LOADED: 'نشست‌ها دریافت شد',
  SESSIONS_REVOKED: 'همه نشست‌ها بسته شد',
  SESSION_REVOKED: 'نشست بسته شد',
  INVITE_INVALID: 'لینک دعوت نامعتبر یا منقضی است',
  LOGIN_FAILED: 'شماره یا رمز عبور درست نیست',
  LOCKED: 'به دلیل تلاش‌های ناموفق، چند دقیقه بعد دوباره امتحان کنید',
  SESSION_EXPIRED: 'نشست شما تمام شده است؛ دوباره وارد شوید',
  LOGGED_IN: 'ورود انجام شد',
  LOGGED_OUT: 'خروج انجام شد',
  RESET_SENT: 'اگر حسابی با این شماره باشد، کد بازیابی پیامک شد',
  RESET_INVALID: 'کد بازیابی نامعتبر یا منقضی است',
  PASSWORD_CHANGED: 'رمز عبور تغییر کرد',
  PASSWORD_WRONG: 'رمز فعلی درست نیست',
  PROFILE_LOADED: 'اطلاعات شما دریافت شد',
  FILES_LOADED: 'فایل‌های منتشرشده دریافت شد',
  FILE_NOT_FOUND: 'فایل پیدا نشد',
} as const;

/** SMS texts; {code} and {link} are filled in. */
export const PORTAL_SMS = {
  INVITE: 'برای ورود به پورتال مشتریان، رمز خود را از این لینک بسازید: {link}',
  RESET_CODE: 'کد بازیابی رمز پورتال: {code}',
} as const;
