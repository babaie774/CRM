/** "a، b, c" -> ["a", "b", "c"]; both Persian and Latin commas split. */
export const splitTags = (text: string): string[] =>
  text
    .split(/[,،]/)
    .map(tag => tag.trim())
    .filter(Boolean);

export const joinTags = (tags: string[]): string =>
  tags.join(COMMON_TEXT.LIST_SEPARATOR);

/** Empty input means "no limit" (null); anything else is a whole number. */
export const toOptionalNumber = (text: string): number | null =>
  text.trim() === '' ? null : Number(text);

export const fromOptionalNumber = (value: number | null): string =>
  value === null ? '' : String(value);

export const digitsOnly = (text: string): string => text.replace(/\D/g, '');
import { COMMON_TEXT } from '@/shared/constants/common-text';
