const PERSIAN_ZERO = 0x06f0;
const ARABIC_ZERO = 0x0660;
const DIGIT_COUNT = 10;
const IRAN_COUNTRY_PREFIX = /^(\+98|0098|98)(?=9\d{9}$)/;

export const toLatinDigits = (value: string): string =>
  value.replace(/[۰-۹٠-٩]/g, digit => {
    const code = digit.charCodeAt(0);
    const zero =
      code >= PERSIAN_ZERO && code < PERSIAN_ZERO + DIGIT_COUNT
        ? PERSIAN_ZERO
        : ARABIC_ZERO;
    return String(code - zero);
  });

/**
 * One spelling per phone number, so duplicate checks and searches match:
 * Persian or Arabic digits become latin, spaces and dashes go, +98 / 0098
 * become a leading 0 for Iranian mobiles.
 */
export const normalizePhone = (value: string): string => {
  const compact = toLatinDigits(value).replace(/[\s\-()]/g, '');
  const local = compact.replace(IRAN_COUNTRY_PREFIX, '');
  return local === compact ? compact : `0${local}`;
};

export const normalizeEmail = (value: string): string =>
  value.trim().toLowerCase();
