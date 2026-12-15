import { COMMON_TEXT } from '@/shared/constants/common-text';
import { getLocaleSettings } from '@/shared/i18n/locale-state';

const MILLION = 1_000_000;
/** IRT shows the stored rials as tomans; every other currency is stored as is. */
const STORED_PER_SHOWN: Record<string, number> = { IRT: 10 };

interface Formats {
  key: string;
  number: Intl.NumberFormat;
  date: Intl.DateTimeFormat;
  dateTime: Intl.DateTimeFormat;
  weekday: Intl.DateTimeFormat;
  time: Intl.DateTimeFormat;
}

let cached: Formats | null = null;

/** Intl formats for the active language, calendar and time zone (23.10). */
function formats(): Formats {
  const { locale, calendar, timeZone } = getLocaleSettings();
  const key = `${locale}|${calendar}|${timeZone}`;
  if (cached?.key === key) return cached;
  const base = locale === 'fa' ? 'fa-IR' : 'en-GB';
  const withCalendar = `${base}-u-ca-${calendar === 'jalali' ? 'persian' : 'gregory'}`;
  cached = {
    key,
    number: new Intl.NumberFormat(base),
    date: new Intl.DateTimeFormat(withCalendar, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone,
    }),
    dateTime: new Intl.DateTimeFormat(withCalendar, {
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone,
    }),
    weekday: new Intl.DateTimeFormat(withCalendar, {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      timeZone,
    }),
    time: new Intl.DateTimeFormat(base, {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone,
    }),
  };
  return cached;
}

const factor = (): number =>
  STORED_PER_SHOWN[getLocaleSettings().currency] ?? 1;

export const formatNumber = (value: number): string =>
  formats().number.format(value);

/** The backend keeps rials (IRT/IRR) or the currency's own unit; the panel shows the business currency. */
export const rialsToTomans = (rials: number): number =>
  Math.round(rials / factor());

export const tomansToRials = (tomans: number): number =>
  Math.round(tomans * factor());

export const formatTomans = (rials: number): string =>
  COMMON_TEXT.TOMANS(formatNumber(rialsToTomans(rials)));

/** Short form for cards, such as eight million in the business currency. */
export const formatTomansShort = (rials: number): string => {
  const tomans = rialsToTomans(rials);
  if (tomans < MILLION) return formatTomans(rials);
  const millions = Math.round((tomans / MILLION) * 10) / 10;
  return COMMON_TEXT.MILLION_TOMANS(formatNumber(millions));
};

export const formatDate = (value: string | null): string =>
  value ? formats().date.format(new Date(value)) : '—';

export const formatDateTime = (value: string | null): string =>
  value ? formats().dateTime.format(new Date(value)) : '—';

/** YYYY-MM-DD of today in the browser's time zone, for date inputs. */
export const todayInputDate = (): string => daysAgoInputDate(0);

const MS_IN_DAY = 86_400_000;

/** YYYY-MM-DD of a day this many days before today, browser time zone. */
export const daysAgoInputDate = (days: number): string => {
  const now = new Date(Date.now() - days * MS_IN_DAY);
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
};

/** Weekday and date, for day headings. */
export const formatWeekday = (value: Date): string =>
  formats().weekday.format(value);

/** 24-hour clock time. */
export const formatTime = (value: string): string =>
  formats().time.format(new Date(value));
