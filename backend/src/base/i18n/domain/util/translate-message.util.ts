import { EN_MESSAGES, ENGLISH_LOCALE, LOCALE_HEADER } from '../constant';

interface Pattern {
  regex: RegExp;
  english: string;
}

const PLACEHOLDER = /\{(\d+)\}/g;
const escapeRegex = (text: string): string =>
  text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Messages that carry values become patterns that capture them. */
const PATTERNS: Pattern[] = Object.entries(EN_MESSAGES)
  .filter(([persian]) => PLACEHOLDER.test(persian))
  .map(([persian, english]) => ({
    regex: new RegExp(
      `^${escapeRegex(persian).replace(/\\\{\d+\\\}/g, '([\\s\\S]*?)')}$`
    ),
    english,
  }));

/** English text of a Persian answer message; anything unknown is returned as it is. */
export function translateMessage(message: string, locale: string): string {
  if (locale !== ENGLISH_LOCALE || !message) return message;
  const exact = EN_MESSAGES[message];
  if (exact) return exact;
  for (const pattern of PATTERNS) {
    const match = pattern.regex.exec(message);
    if (match) {
      return pattern.english.replace(
        PLACEHOLDER,
        (_, index: string) => match[Number(index) + 1] ?? ''
      );
    }
  }
  return message;
}

/** The interface language a request asks for: the panel header, then Accept-Language. */
export function requestLocale(headers: Record<string, unknown>): string {
  const own = headers[LOCALE_HEADER];
  if (typeof own === 'string' && own) return own.toLowerCase();
  const accept = headers['accept-language'];
  return typeof accept === 'string' && accept.toLowerCase().startsWith('en')
    ? ENGLISH_LOCALE
    : '';
}
