import type { UiLocale } from './locale-state';

/** The English texts, keyed by the Persian source text (23.11). */
export async function loadDictionary(
  locale: UiLocale
): Promise<Record<string, string>> {
  if (locale === 'fa') return {};
  const { EN_DICTIONARY } = await import('./locales/en');
  return EN_DICTIONARY;
}
