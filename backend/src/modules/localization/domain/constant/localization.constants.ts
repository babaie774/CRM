export enum UiLocale {
  FA = 'fa',
  EN = 'en',
}

export enum CalendarKind {
  JALALI = 'jalali',
  GREGORIAN = 'gregorian',
}

/** IRT is the toman: amounts are kept in rials and shown divided by ten. */
export const CURRENCY_CODES = [
  'IRT',
  'IRR',
  'USD',
  'EUR',
  'AED',
  'TRY',
] as const;
export type CurrencyCode = (typeof CURRENCY_CODES)[number];

export const DEFAULT_LOCALE = UiLocale.FA;
export const DEFAULT_TIME_ZONE = 'Asia/Tehran';
export const DEFAULT_CALENDAR = CalendarKind.JALALI;
export const DEFAULT_CURRENCY: CurrencyCode = 'IRT';
export const TIME_ZONE_MAX_LENGTH = 64;
export const CURRENCY_MAX_LENGTH = 8;
export const LOCALE_MAX_LENGTH = 8;

/** Time zones the runtime knows; a value outside it is refused. */
export const isKnownTimeZone = (value: string): boolean => {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: value });
    return true;
  } catch {
    return false;
  }
};
