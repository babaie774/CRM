import { getDictionary, getLocaleSettings } from './locale-state';

interface Pattern {
  /** The fixed text around the placeholders, in order. */
  parts: string[];
  /** The placeholder number of each gap between two parts. */
  slots: number[];
  english: string;
}

const PLACEHOLDER = /\{(\d+)\}/g;
const HAS_PLACEHOLDER = /\{\d+\}/;
const TOMAN_FA = 'تومان';
const TOMAN_EN = /\btomans?\b/gi;
const CURRENCY_NAMES: Record<string, { fa: string; en: string }> = {
  IRT: { fa: 'تومان', en: 'tomans' },
  IRR: { fa: 'ریال', en: 'rials' },
};

let patternsOf: Record<string, string> | null = null;
let patterns: Pattern[] = [];

function toPattern(persian: string, english: string): Pattern {
  const parts: string[] = [];
  const slots: number[] = [];
  let last = 0;
  for (const match of persian.matchAll(PLACEHOLDER)) {
    parts.push(persian.slice(last, match.index));
    slots.push(Number(match[1]));
    last = match.index + match[0].length;
  }
  parts.push(persian.slice(last));
  return { parts, slots, english };
}

/** The values in the gaps when the text fits the pattern, else null. */
function matchPattern(pattern: Pattern, text: string): string[] | null {
  const { parts, slots } = pattern;
  const first = parts[0] ?? '';
  const tail = parts[parts.length - 1] ?? '';
  if (!text.startsWith(first) || !text.endsWith(tail)) return null;
  if (first.length + tail.length > text.length) return null;
  const end = text.length - tail.length;
  const values: string[] = [];
  let cursor = first.length;
  for (let gap = 0; gap < slots.length; gap += 1) {
    const next = parts[gap + 1] ?? '';
    const stop = gap === slots.length - 1 ? end : text.indexOf(next, cursor);
    if (stop < cursor || stop > end) return null;
    values[slots[gap] ?? gap] = text.slice(cursor, stop);
    cursor = stop + next.length;
  }
  return values;
}

/** The pattern with more fixed text is the more specific one, so it is tried first. */
const fixedLength = (pattern: Pattern): number =>
  pattern.parts.reduce((total, part) => total + part.length, 0);

function compiledPatterns(): Pattern[] {
  const dictionary = getDictionary();
  if (patternsOf === dictionary) return patterns;
  patternsOf = dictionary;
  patterns = Object.entries(dictionary)
    .filter(([persian]) => HAS_PLACEHOLDER.test(persian))
    .map(([persian, english]) => toPattern(persian, english))
    .sort((a, b) => fixedLength(b) - fixedLength(a));
  return patterns;
}

/** The currency's name in place of «تومان» when the business uses another one. */
export function currencyName(): string {
  const { currency, locale } = getLocaleSettings();
  const known = CURRENCY_NAMES[currency];
  if (known) return known[locale];
  return currency;
}

function withCurrency(text: string): string {
  const { currency, locale } = getLocaleSettings();
  if (currency === 'IRT') return text;
  return locale === 'fa'
    ? text.replaceAll(TOMAN_FA, currencyName())
    : text.replace(TOMAN_EN, currencyName());
}

/** A Persian interface text in the active language; unknown texts stay Persian. */
export function translate(text: string): string {
  if (getLocaleSettings().locale === 'fa') return withCurrency(text);
  const dictionary = getDictionary();
  const exact = dictionary[text];
  if (exact !== undefined) return withCurrency(exact);
  for (const pattern of compiledPatterns()) {
    const values = matchPattern(pattern, text);
    if (values) {
      return withCurrency(
        pattern.english.replace(
          PLACEHOLDER,
          (_, index: string) => values[Number(index)] ?? ''
        )
      );
    }
  }
  return withCurrency(text);
}
