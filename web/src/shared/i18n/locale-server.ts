import { cookies } from 'next/headers';

import {
  decodeLocaleCookie,
  LOCALE_COOKIE,
  type LocaleSettings,
} from './locale-state';
import { EN_DICTIONARY } from './locales/en';

/** The visitor's language settings, from the cookie the panel keeps in step. */
export async function readLocaleSettings(): Promise<LocaleSettings> {
  const store = await cookies();
  return decodeLocaleCookie(store.get(LOCALE_COOKIE)?.value);
}

/** A page title in the visitor's language, for generateMetadata. */
export async function localizedTitle(persian: string): Promise<string> {
  const { locale } = await readLocaleSettings();
  return locale === 'en' ? (EN_DICTIONARY[persian] ?? persian) : persian;
}
