import { localized } from '@/shared/i18n/localized';

export const LOCALE_TEXT = localized({
  TITLE: 'زبان و زمان',
  HINT: 'زبان، منطقه‌ی زمانی، تقویم و واحد پول کسب‌وکار را مدیر تعیین می‌کند. هر کاربر می‌تواند زبان و منطقه‌ی زمانی خودش را جدا انتخاب کند.',
  ORGANIZATION: 'تنظیمات کسب‌وکار',
  MINE: 'تنظیمات من',
  LANGUAGE: 'زبان',
  TIME_ZONE: 'منطقه‌ی زمانی',
  CALENDAR: 'تقویم',
  CURRENCY: 'واحد پول',
  SAVE: 'ذخیره',
  SAVED: 'ذخیره شد',
  BUSINESS_VALUE: (value: string) => `مثل کسب‌وکار (${value})`,
  ONLY_MANAGERS: 'فقط مالک و مدیر می‌توانند تنظیمات کسب‌وکار را عوض کنند.',
  LOAD_ERROR: 'تنظیمات زبان دریافت نشد',
  CURRENCY_NOTE:
    'مبلغ‌ها با واحد پول جدید نمایش داده می‌شوند؛ مبلغ‌های ذخیره‌شده تبدیل نمی‌شوند.',
});

export const LOCALE_LABELS = localized<Record<string, string>>({
  fa: 'فارسی (راست به چپ)',
  en: 'English (چپ به راست)',
});

export const CALENDAR_LABELS = localized<Record<string, string>>({
  jalali: 'هجری شمسی',
  gregorian: 'میلادی',
});

export const CURRENCY_LABELS = localized<Record<string, string>>({
  IRT: 'تومان',
  IRR: 'ریال',
  USD: 'دلار آمریکا',
  EUR: 'یورو',
  AED: 'درهم امارات',
  TRY: 'لیر ترکیه',
});

export const labelOf = (labels: Record<string, string>, key: string): string =>
  labels[key] ?? key;
