import { localized } from '@/shared/i18n/localized';
import type { AutomationRunStatus, AutomationSkipReason } from '../hooks/types';
import type { ChipTone } from '@/shared/components/base/Chip';

export const AUTOMATION_TEXT = localized({
  TITLE: 'اجرای خودکارها',
  HINT: 'هر کار خودکار (مثل ارسال سند به حسابداری) اینجا ثبت می‌شود. کار ناموفق تا ۵ بار با فاصله دوباره اجرا می‌شود؛ اگر باز هم نشد، می‌توانید دستی تکرارش کنید.',
  FILTER: 'وضعیت',
  ALL: 'همه',
  HANDLER: 'کار',
  STATUS: 'وضعیت',
  RECORD: 'رکورد',
  ATTEMPTS: 'تلاش',
  WHEN: 'زمان',
  DETAILS: 'جزئیات',
  DETAILS_LABEL: (name: string) => `جزئیات ${name}`,
  RETRY: 'اجرای دوباره',
  CANCEL: 'لغو',
  RETRY_LABEL: (name: string) => `اجرای دوباره ${name}`,
  CANCEL_LABEL: (name: string) => `لغو ${name}`,
  TRIGGER: 'آغازگر',
  NEXT_TRY: 'تلاش بعدی',
  ERROR: 'خطا',
  RESULT: 'نتیجه',
  PAYLOAD: 'داده ورودی',
  DEPTH: 'عمق زنجیره',
  CLOSE: 'بستن',
  ATTEMPTS_OF: (done: string, max: string) => `${done} از ${max}`,
  EMPTY: 'هنوز کار خودکاری اجرا نشده است',
  LOAD_ERROR: 'دریافت اجراها ممکن نشد',
  NONE: '—',
} as const);

export const STATUS_LABELS: Record<AutomationRunStatus, string> = localized({
  queued: 'در صف',
  running: 'در حال اجرا',
  succeeded: 'موفق',
  failed: 'ناموفق',
  skipped: 'اجرا نشد',
});

export const STATUS_TONES: Record<AutomationRunStatus, ChipTone> = {
  queued: 'info',
  running: 'info',
  succeeded: 'good',
  failed: 'bad',
  skipped: 'neutral',
};

export const SKIP_LABELS: Record<AutomationSkipReason, string> = localized({
  loop: 'جلوگیری از حلقه تکراری',
  too_deep: 'زنجیره بیش از حد طولانی',
  cancelled: 'لغو دستی',
  no_handler: 'کاری برای اجرا تعریف نشده',
});

const HANDLER_LABELS: Record<string, string> = localized({
  'accounting.push-document': 'ارسال سند به حسابداری',
  'accounting.pull-settlements': 'دریافت تسویه‌ها از حسابداری',
});

export const handlerLabel = (handler: string): string =>
  HANDLER_LABELS[handler] ?? handler;

export const STATUS_ORDER: AutomationRunStatus[] = [
  'failed',
  'queued',
  'running',
  'succeeded',
  'skipped',
];
