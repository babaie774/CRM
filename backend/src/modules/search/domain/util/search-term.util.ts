import { toLatinDigits } from '@modules/base/core/domain/util';

const LIKE_WILDCARDS = /[%_\\]/g;
const PHONE_LIKE = /^[+\d\s\-()]+$/;
const PHONE_SEPARATORS = /[\s\-()]/g;

/**
 * The term as the providers get it: trimmed, latin digits, LIKE wildcards
 * removed, and a phone number without spaces or dashes, so a number typed
 * with Persian digits and spaces finds the stored phone.
 */
export const toSearchTerm = (raw: string): string => {
  const cleaned = toLatinDigits(raw.trim()).replace(LIKE_WILDCARDS, '');
  return PHONE_LIKE.test(cleaned)
    ? cleaned.replace(PHONE_SEPARATORS, '')
    : cleaned;
};
