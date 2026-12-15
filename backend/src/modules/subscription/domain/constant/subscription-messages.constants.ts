export const SUBSCRIPTION_MESSAGES = {
  PLAN_NOT_FOUND: 'طرح اشتراک پیدا نشد',
  PLAN_CODE_TAKEN: 'طرحی با این کد وجود دارد',
  PLAN_SAVED: 'طرح اشتراک ذخیره شد',
  PLANS_LOADED: 'طرح‌های اشتراک دریافت شد',
  CUSTOMERS_LOADED: 'فهرست مشتریان دریافت شد',
  CUSTOMER_LOADED: 'پرونده مشتری دریافت شد',
  CUSTOMER_CREATED: 'مشتری ساخته شد و دوره آزمایشی شروع شد',
  CUSTOMER_NOT_FOUND: 'مشتری پیدا نشد',
  SUBSCRIPTION_SAVED: 'اشتراک به‌روز شد',
  SUBSCRIPTION_LOADED: 'اطلاعات اشتراک دریافت شد',
  INVOICE_NOT_FOUND: 'صورتحساب اشتراک پیدا نشد',
  INVOICE_ISSUED: 'صورتحساب اشتراک صادر شد',
  INVOICE_NOT_OPEN: 'این صورتحساب دیگر قابل پرداخت نیست',
  INVOICE_PAID: 'پرداخت ثبت شد و اشتراک فعال شد',
  INVOICE_VOIDED: 'صورتحساب باطل شد',
  INVOICE_LOADED: 'صورتحساب دریافت شد',
  PAYMENT_NOT_READY:
    'پرداخت آنلاین هنوز راه‌اندازی نشده است؛ با پشتیبانی تماس بگیرید',
  PAYMENT_START_FAILED: 'اتصال به درگاه پرداخت انجام نشد؛ دوباره تلاش کنید',
  PAYMENT_STARTED: 'به درگاه پرداخت می‌روید',
  PAYMENT_FAILED: 'پرداخت انجام نشد یا لغو شد',
  PAYMENT_CHECKED: 'نتیجه پرداخت بررسی شد',
  FREE_PLAN_NO_INVOICE: 'این طرح رایگان است و صورتحساب ندارد',
  NO_SUBSCRIPTION: 'این سازمان هنوز اشتراک ندارد؛ اول یک طرح انتخاب کنید',
  PLAN_DESCRIPTION: 'اشتراک',
  SMS_TRIAL_ENDING:
    'دوره آزمایشی {business} تا {days} روز دیگر تمام می‌شود. برای ادامه، اشتراک را از این لینک پرداخت کنید: {link}',
  SMS_RENEWAL:
    'صورتحساب تمدید اشتراک {business} صادر شد. مبلغ: {amount} ریال. پرداخت: {link}',
  SMS_SUSPENDED:
    'اشتراک {business} به دلیل پرداخت‌نشدن غیرفعال شد. برای فعال‌سازی دوباره: {link}',
  NOTIFY_TRIAL_ENDING: 'دوره آزمایشی رو به پایان است',
  NOTIFY_SUSPENDED: 'اشتراک به دلیل پرداخت‌نشدن غیرفعال شد',
  NOTIFY_RENEWAL: 'صورتحساب تمدید اشتراک صادر شد',
  NOTIFY_SUPPORT_REQUEST: 'درخواست ورود پشتیبانی',
  NOTIFY_SUPPORT_REQUEST_BODY:
    '{staff} برای «{reason}» درخواست ورود به پنل دارد',
} as const;
