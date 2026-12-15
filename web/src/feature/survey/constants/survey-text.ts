import { localized } from '@/shared/i18n/localized';
import type { SurveyTrigger } from '@/api';

export const SURVEY_TEXT = localized({
  SETTINGS_TITLE: 'نظرسنجی رضایت',
  SETTINGS_HINT:
    'بعد از هر مورد روشن، یک پیامک کوتاه با لینک نظرسنجی (امتیاز ۱ تا ۵ و نظر) برای مشتری فرستاده می‌شود.',
  WHEN: 'ارسال بعد از',
  MESSAGE: 'متن پیامک',
  MESSAGE_HINT: '{link} را در متن بگذارید؛ جای لینک نظرسنجی است.',
  SAVE: 'ذخیره',
  LOAD_ERROR: 'نظرسنجی دریافت نشد',
  REPORT_TITLE: 'رضایت مشتریان',
  PERIOD: 'بازه',
  DAYS: (days: string) => `${days} روز اخیر`,
  SENT: 'ارسال‌شده',
  ANSWERED: 'پاسخ‌داده',
  AVERAGE: 'میانگین امتیاز',
  ANSWER_RATE: 'نرخ پاسخ',
  SCORES: 'پخش امتیازها',
  SCORE_ROW: (score: string) => `امتیاز ${score}`,
  BY_TRIGGER: 'به تفکیک مورد',
  ANSWERS: 'پاسخ‌ها',
  CONTACT: 'مشتری',
  SCORE: 'امتیاز',
  COMMENT: 'نظر',
  AT: 'زمان پاسخ',
  KIND: 'بعد از',
  EMPTY: 'هنوز پاسخی نیامده',
  NONE: '—',
  SETTINGS_LINK: 'تنظیم نظرسنجی',
  PUBLIC_TITLE: (name: string) => `نظر شما برای ${name}`,
  PUBLIC_QUESTION: 'از خدمتی که گرفتید چقدر راضی بودید؟',
  PUBLIC_SCORE: (score: string) => `${score} از ۵`,
  PUBLIC_COMMENT: 'نظر شما (اختیاری)',
  PUBLIC_SEND: 'ارسال نظر',
  PUBLIC_THANKS: 'ممنون از وقتی که گذاشتید. نظر شما ثبت شد.',
  PUBLIC_NOT_FOUND: 'این نظرسنجی پیدا نشد یا مهلتش گذشته است.',
  PUBLIC_PICK: 'یک امتیاز انتخاب کنید',
  LOW: 'ناراضی',
  HIGH: 'خیلی راضی',
} as const);

export const TRIGGER_LABELS: Record<SurveyTrigger, string> = localized({
  invoice_paid: 'پرداخت فاکتور',
  visit_closed: 'پایان ویزیت',
  ticket_closed: 'بسته شدن تیکت',
  appointment_attended: 'حضور در نوبت',
});

export const PERIOD_DAYS = [7, 30, 90, 365];
export const SCORE_VALUES = [1, 2, 3, 4, 5];
