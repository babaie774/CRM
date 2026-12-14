export type UiLocale = 'fa' | 'en';
export type CalendarKind = 'jalali' | 'gregorian';

/** What the panel shows in: language, time zone, calendar, currency (23.10). */
export interface LocaleSettings {
  locale: UiLocale;
  timeZone: string;
  calendar: CalendarKind;
  currency: string;
}

export const DEFAULT_LOCALE_SETTINGS: LocaleSettings = {
  locale: 'fa',
  timeZone: 'Asia/Tehran',
  calendar: 'jalali',
  currency: 'IRT',
};

/** The cookie the server layout reads to set the page language and direction. */
export const LOCALE_COOKIE = 'crm_locale';
const COOKIE_PARTS = 4;
const SEPARATOR = '|';

let active: LocaleSettings = DEFAULT_LOCALE_SETTINGS;
let dictionary: Record<string, string> = {};

export const getLocaleSettings = (): LocaleSettings => active;

export const setLocaleSettings = (settings: LocaleSettings): void => {
  active = settings;
};

export const getDictionary = (): Record<string, string> => dictionary;

export const setDictionary = (next: Record<string, string>): void => {
  dictionary = next;
};

export const isRightToLeft = (locale: UiLocale): boolean => locale === 'fa';

export const encodeLocaleCookie = (settings: LocaleSettings): string =>
  [
    settings.locale,
    settings.timeZone,
    settings.calendar,
    settings.currency,
  ].join(SEPARATOR);

export function decodeLocaleCookie(value: string | undefined): LocaleSettings {
  const parts = (value ?? '').split(SEPARATOR);
  if (parts.length !== COOKIE_PARTS) return DEFAULT_LOCALE_SETTINGS;
  const [locale, timeZone, calendar, currency] = parts;
  return {
    locale: locale === 'en' ? 'en' : 'fa',
    timeZone: timeZone || DEFAULT_LOCALE_SETTINGS.timeZone,
    calendar: calendar === 'gregorian' ? 'gregorian' : 'jalali',
    currency: currency || DEFAULT_LOCALE_SETTINGS.currency,
  };
}
