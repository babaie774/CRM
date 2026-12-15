import { localized } from '@/shared/i18n/localized';

export const DEVELOPERS_TEXT = localized({
  TITLE: 'مستندات API عمومی',
  INTRO:
    'با API عمومی، نرم‌افزارهای دیگر شرکت شما مخاطب، لید، فرصت، فاکتور، وظیفه، نوبت و دیگر داده‌ها را می‌خوانند و ثبت می‌کنند.',
  NAV_LABEL: 'بخش‌های مستندات',
  GUIDE: 'راهنما',
  ENDPOINTS: 'همه درخواست‌ها',
  WEBHOOKS: 'وب‌هوک‌ها',
  BASE_URL: 'نشانی پایه',
  AUTH: 'احراز هویت',
  AUTH_BODY:
    'مدیر سازمان در «تنظیمات، اتصال‌ها» کلید می‌سازد. کلید را در سرآیند x-api-key هر درخواست بفرستید. هر کلید فقط به بخش‌هایی که برایش انتخاب شده دسترسی دارد و بدون اجازه نوشتن فقط می‌خواند.',
  TEST_KEYS: 'کلید آزمایشی',
  TEST_KEYS_BODY:
    'کلید آزمایشی فقط خواندنی است و پس از ۷ روز باطل می‌شود؛ برای امتحان همین صفحه مناسب است.',
  LIMITS: 'محدودیت تعداد درخواست',
  LIMITS_BODY:
    'هر کلید در هر دقیقه تعداد محدودی درخواست می‌فرستد. سرآیندهای x-ratelimit-limit، x-ratelimit-remaining و x-ratelimit-reset باقی‌مانده را نشان می‌دهند. پس از سقف، پاسخ 429 با سرآیند retry-after می‌آید.',
  VERSIONS: 'نسخه‌ها',
  VERSIONS_BODY:
    'همه نشانی‌ها با /api/v1 شروع می‌شوند. تغییر ناسازگار فقط در نسخه بعدی (v2) می‌آید و v1 تا یک نسخه پس از آن کار می‌کند.',
  PAGES: 'صفحه‌بندی',
  PAGES_BODY:
    'فهرست‌ها page و limit (حداکثر ۵۰) می‌گیرند و total را هم برمی‌گردانند.',
  RESPONSES: 'شکل پاسخ',
  RESPONSES_BODY:
    'هر پاسخ موفق داده را در data می‌آورد. خطا success: false، کد HTTP و errorCode دارد.',
  ERRORS: 'کدهای خطا',
  ERROR_CODE: 'errorCode',
  HTTP_STATUS: 'کد HTTP',
  MEANING: 'معنی',
  SEARCH: 'جست‌وجوی درخواست',
  ALL_GROUPS: 'همه گروه‌ها',
  GROUP: 'گروه',
  PARAMETERS: 'پارامترها',
  NAME: 'نام',
  WHERE: 'محل',
  REQUIRED: 'لازم',
  OPTIONAL: 'اختیاری',
  REQUEST_EXAMPLE: 'نمونه درخواست',
  RESPONSE_EXAMPLE: 'نمونه پاسخ',
  RESPONSE_CODES: 'پاسخ‌ها',
  TRY: 'امتحان کنید',
  TRY_KEY: 'کلید آزمایشی',
  TRY_KEY_HINT: 'کلید فقط در همین صفحه می‌ماند و جایی ذخیره نمی‌شود.',
  TRY_BODY: 'بدنه درخواست (JSON)',
  TRY_SEND: 'ارسال',
  TRY_RESULT: (status: number, ms: number) =>
    `پاسخ ${status} در ${ms} میلی‌ثانیه`,
  TRY_BAD_JSON: 'بدنه JSON درست نیست',
  NO_ENDPOINTS: 'درخواستی پیدا نشد',
  LOAD_ERROR: 'مستندات دریافت نشد',
  WEBHOOKS_BODY:
    'پس از هر تغییر، رویداد با POST به نشانی شما فرستاده می‌شود. پاسخ 2xx یعنی رسید؛ در غیر این صورت تا ۵ بار (۱، ۵، ۳۰، ۱۲۰ و ۷۲۰ دقیقه بعد) دوباره فرستاده می‌شود.',
  WEBHOOK_HEADERS: 'سرآیندها',
  WEBHOOK_SIGNATURE: 'بررسی امضا',
  WEBHOOK_SIGNATURE_BODY:
    'امضا HMAC-SHA256 رشته «timestamp.body» با کلید امضای وب‌هوک است. رویدادی را که زمانش بیش از ۵ دقیقه با ساعت شما فاصله دارد رد کنید.',
  WEBHOOK_EVENTS: 'رویدادها',
  WEBHOOK_EVENTS_BODY:
    'نام رویداد «نوع.کار» است. بدنه کوتاه است؛ جزئیات رکورد را با API بخوانید.',
  WEBHOOK_SAMPLE: 'نمونه بدنه',
  RECORD_TYPES: 'نوع‌ها',
  ACTIONS: 'کارها',
} as const);

export const HEADER_TEXT = localized({
  'x-crm-event': 'نام رویداد',
  'x-crm-delivery': 'شناسه ارسال؛ در ارسال دوباره همان می‌ماند',
  'x-crm-timestamp': 'زمان ارسال (ثانیه یونیکس)',
  'x-crm-signature': 'sha256=امضا',
  'idempotency-key': 'همان شناسه ارسال، برای جلوگیری از ثبت تکراری',
});

export const ERROR_TEXT = localized({
  VALIDATION_FAILED: 'داده‌های فرستاده‌شده کامل یا درست نیست (فهرست در errors)',
  UNAUTHORIZED: 'کلید نیست، باطل شده یا تاریخش گذشته است',
  FORBIDDEN: 'کلید به این بخش یا به نوشتن دسترسی ندارد',
  NOT_FOUND: 'رکورد یا نشانی پیدا نشد',
  CONFLICT: 'با داده‌ای که هست تداخل دارد (مثلاً تکراری)',
  TOO_MANY_REQUESTS: 'از سقف درخواست در دقیقه گذشته‌اید',
  INTERNAL_ERROR: 'خطای سرور؛ به تیم فنی خبر داده شده است',
});

export const ERROR_STATUS: Record<string, number> = {
  VALIDATION_FAILED: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_ERROR: 500,
};

export const WEBHOOK_RECORD_TYPES = [
  'contact',
  'lead',
  'deal',
  'task',
  'ticket',
  'appointment',
  'order',
  'invoice',
  'payment',
  'cheque',
  'attachment',
] as const;
export const WEBHOOK_ACTIONS = [
  'create',
  'update',
  'delete',
  'restore',
  'merge',
] as const;

export const API_BASE_PATH = '/api/v1';
export const SAMPLE_KEY = 'crm_live_xxxxxxxxxxxxxxxx';

export const WEBHOOK_SAMPLE = {
  id: '9b1f0c6e-2c3a-4f7e-8d55-1a2b3c4d5e6f',
  event: 'lead.create',
  recordType: 'lead',
  recordId: '3f2a9c1e-7b64-4d1a-9a52-0c5e8e1b2d77',
  action: 'create',
  actorUserId: '5d0c2a7b-8e1f-4b3a-9c6d-7e8f9a0b1c2d',
  occurredAt: '2026-01-31T09:00:00.000Z',
};

export const SIGNATURE_CODE = `import { createHmac, timingSafeEqual } from 'node:crypto';

function isValid(secret, timestamp, rawBody, header) {
  const expected = 'sha256=' + createHmac('sha256', secret)
    .update(timestamp + '.' + rawBody)
    .digest('hex');
  return expected.length === header.length &&
    timingSafeEqual(Buffer.from(expected), Buffer.from(header));
}`;

export const SAMPLE_RESPONSE = {
  success: true,
  status: 200,
  message: '…',
  data: '…',
  total: 1,
  page: 1,
  limit: 20,
};
