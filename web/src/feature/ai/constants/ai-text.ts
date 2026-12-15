import { localized } from '@/shared/i18n/localized';
import type { ChipTone } from '@/shared/components/base/Chip';

import type {
  AiInsightKind,
  AiReviewStatus,
  DraftPurpose,
} from '../hooks/types';

export const AI_PATHS = {
  tools: '/ai',
  settings: '/settings/ai',
  calls: '/calls',
  callOf: (id: string) => `/ai/calls/${id}`,
  leadOf: (id: string) => `/leads/${id}`,
  dealOf: () => '/deals',
  tasks: '/tasks',
};

export const KIND_LABELS: Record<AiInsightKind, string> = localized({
  transcript: 'متن تماس',
  call_summary: 'خلاصه و اقدام بعدی',
  call_quality: 'ارزیابی کیفیت تماس',
  message_draft: 'پیش‌نویس پیام',
  report_answer: 'پاسخ پرسش',
});

export const REVIEW_LABELS: Record<AiReviewStatus, string> = localized({
  draft: 'منتظر بررسی',
  accepted: 'تأیید شد',
  edited: 'اصلاح و تأیید شد',
  rejected: 'رد شد',
});

export const REVIEW_TONES: Record<AiReviewStatus, ChipTone> = {
  draft: 'warn',
  accepted: 'good',
  edited: 'info',
  rejected: 'neutral',
};

export const PURPOSE_LABELS: Record<DraftPurpose, string> = localized({
  follow_up: 'پیگیری',
  invite: 'دعوت به جلسه یا کلاس',
  reminder: 'یادآوری',
});

export const READINESS_LABELS: Record<string, string> = localized({
  ready: 'آماده خرید',
  comparing: 'در حال مقایسه',
  needs_info: 'نیاز به اطلاعات',
  no_intent: 'بدون قصد خرید',
});

export const AI_TEXT = localized({
  NO_VALUE: '—',
  SEPARATOR: '، ',
  LOAD_ERROR: 'بارگذاری نشد. دوباره تلاش کنید.',
  // tools page
  TOOLS_TITLE: 'ابزارهای هوشمند',
  SETTINGS_LINK: 'تنظیمات هوش مصنوعی',
  PRIORITY: 'لیدهایی که اول باید پیگیری شوند',
  PRIORITY_HINT:
    'امتیاز از ۱۰۰، از نرخ تبدیل منبع، تازگی، آمادگی خرید و امتیاز فعلی لید.',
  PRIORITY_EMPTY: 'لید بازی برای اولویت‌بندی نیست.',
  RISK: 'معامله‌هایی که در خطر از دست رفتن‌اند',
  RISK_HINT:
    'ریسک از ۱۰۰، از روزهای بدون اقدام، تاریخ بستن گذشته، ماندن در مرحله و کارهای عقب‌افتاده.',
  RISK_EMPTY: 'معامله بازی در خطر نیست.',
  SCORE: 'امتیاز',
  RISK_SCORE: 'ریسک',
  OWNER: 'مسئول',
  REASONS: 'دلایل',
  TITLE: 'عنوان',
  OPEN: 'باز کردن',
  DRAFT: 'پیش‌نویس پیام',
  ASK: 'پرسش از گزارش‌ها',
  ASK_HINT:
    'پاسخ فقط از ارقام این دوره و دوره قبل هر همکار ساخته می‌شود و ارقام کنار پاسخ می‌ماند.',
  QUESTION: 'پرسش شما',
  FROM: 'از تاریخ',
  TO: 'تا تاریخ',
  SEND_QUESTION: 'بپرس',
  TRANSCRIPTS: 'جستجو در متن تماس‌ها',
  SEARCH: 'کلمه یا عبارت',
  SEARCH_BUTTON: 'جستجو',
  TRANSCRIPTS_EMPTY: 'متنی پیدا نشد.',
  OPEN_CALL: 'دیدن تماس',
  // draft modal
  PURPOSE: 'هدف پیام',
  NOTE: 'توضیح برای نویسنده (اختیاری)',
  MAKE_DRAFT: 'ساخت پیش‌نویس',
  COPY: 'کپی متن',
  COPIED: 'کپی شد',
  // call page
  CALL_TITLE: 'هوش مصنوعی برای این تماس',
  CALLS_LINK: 'بازگشت به تماس‌ها',
  MAKE_TRANSCRIPT: 'ساخت متن تماس',
  MAKE_SUMMARY: 'خلاصه و اقدام بعدی',
  MAKE_QUALITY: 'ارزیابی کیفیت',
  CALL_HINT:
    'اول متن تماس ساخته می‌شود؛ خلاصه و ارزیابی از آخرین متن (یا متن اصلاح‌شده) ساخته می‌شوند.',
  CALL_EMPTY: 'هنوز خروجی‌ای برای این تماس ساخته نشده است.',
  // insight card
  EVIDENCE: 'شواهد',
  NO_EVIDENCE: 'مدل شاهدی نیاورد؛ با احتیاط بررسی کنید.',
  MODEL: 'مدل',
  BY: 'سازنده',
  REVIEWED_BY: 'بررسی',
  SUMMARY: 'خلاصه',
  DECISION: 'تصمیم مشتری',
  NEXT_STEP: 'اقدام بعدی',
  IN_DAYS: 'روز بعد',
  OVERALL: 'نمره کل',
  ADVICE: 'پیشنهاد',
  OF_TEN: 'از ۱۰',
  QUESTION_LABEL: 'پرسش',
  ACCEPT: 'تأیید',
  EDIT: 'اصلاح',
  REJECT: 'رد',
  SAVE_EDIT: 'ثبت اصلاح',
  CANCEL: 'انصراف',
  REVIEW_NOTE: 'یادداشت بررسی (اختیاری)',
  TEXT_LABEL: 'متن',
  NEXT_STEP_DAYS: 'چند روز بعد',
  MAKE_TASK: 'ساخت کار پیگیری',
  TASK_MADE: 'کار پیگیری ساخته شد',
  OPEN_TASKS: 'دیدن کارها',
  // settings
  SETTINGS_TITLE: 'تنظیمات هوش مصنوعی',
  SETTINGS_HINT:
    'هر سرویس سازگار با OpenAI کار می‌کند: درگاه‌های ایرانی، مدل روی سرور خودتان یا سرویس خارجی، هرجا مجاز است. متن تماس‌ها و داده‌ها به همین سرویس فرستاده می‌شود.',
  ENABLED: 'ابزارهای هوش مصنوعی روشن باشد',
  BASE_URL: 'نشانی سرویس (Base URL)',
  USE_LOCAL: 'استفاده از مدل نصب‌شده روی سرور',
  LOCAL_HINT:
    'اگر مدل داخلی و تبدیل گفتار فارسی روی سرور خود سازمان نصب شده، این دکمه نشانی و نام مدل‌ها را پر می‌کند. کلید API لازم نیست و با قطع اینترنت هم کار می‌کند.',
  API_KEY: 'کلید API',
  API_KEY_SAVED: 'کلید ذخیره شده است؛ برای تغییر، کلید تازه را وارد کنید.',
  REMOVE_KEY: 'حذف کلید ذخیره‌شده',
  CHAT_MODEL: 'مدل گفتگو',
  TRANSCRIBE_MODEL: 'مدل تبدیل صدا به متن',
  CRITERIA: 'معیارهای ارزیابی تماس',
  CRITERIA_HINT:
    'هر معیار از ۰ تا ۱۰ نمره می‌گیرد و وزنش در نمره کل حساب می‌شود.',
  CRITERION: 'معیار',
  WEIGHT: 'وزن (۱ تا ۱۰)',
  ADD_CRITERION: 'افزودن معیار',
  REMOVE: 'حذف',
  SAVE: 'ذخیره',
  SAVED: 'ذخیره شد.',
} as const);
