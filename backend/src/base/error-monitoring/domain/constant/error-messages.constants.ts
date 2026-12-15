export const ERROR_MESSAGES = {
  BAD_REQUEST: 'درخواست نامعتبر است',
  UNAUTHORIZED: 'لطفاً دوباره وارد شوید',
  FORBIDDEN: 'به این بخش دسترسی ندارید',
  NOT_FOUND: 'موردی یافت نشد',
  CONFLICT: 'این مورد قبلاً ثبت شده است',
  TOO_MANY_REQUESTS: 'تعداد درخواست‌ها زیاد است. کمی بعد دوباره تلاش کنید',
  VALIDATION_FAILED: 'اطلاعات واردشده کامل یا درست نیست',
  SERVICE_UNAVAILABLE: 'سرویس در دسترس نیست. کمی بعد دوباره تلاش کنید',
  INTERNAL_ERROR: 'خطایی رخ داد. لطفاً دوباره تلاش کنید',
  LICENSE_REQUIRED: 'لایسنس این نسخه معتبر نیست',
  TWO_FACTOR_REQUIRED: 'کد ورود دومرحله‌ای لازم است',
} as const;
