const DATE_FORMAT = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  timeZone: 'Asia/Tehran',
});
const NUMBER_FORMAT = new Intl.NumberFormat('fa-IR');

/** A Jalali date as printed on a document, or nothing. */
export const printDate = (value: unknown): string => {
  if (value === null || value === undefined || value === '') return '';
  const date = value instanceof Date ? value : new Date(String(value));
  return Number.isNaN(date.getTime()) ? '' : DATE_FORMAT.format(date);
};

export const printAmount = (value: unknown): string =>
  value === null || value === undefined || value === ''
    ? ''
    : NUMBER_FORMAT.format(Number(value));

export const printText = (value: unknown): string =>
  value === null || value === undefined ? '' : String(value);

export const firstOf = (value: unknown): string =>
  Array.isArray(value) && value.length ? String(value[0]) : '';
