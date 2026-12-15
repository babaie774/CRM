const JALALI_PARTS = new Intl.DateTimeFormat('en-u-ca-persian-nu-latn', {
  timeZone: 'UTC',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
});

const MS_IN_DAY = 86_400_000;
/** Gregorian year of 1 Farvardin is the Jalali year plus this. */
const GREGORIAN_OFFSET = 621;
/** 1 Farvardin falls on 19–22 March; start the search on 20 March. */
const MARCH = 2;
const FARVARDIN_START_DAY = 20;
const FIRST_HALF_MONTHS = 6;
const FIRST_HALF_DAYS = 31;
const SECOND_HALF_DAYS = 30;
/** Days to try around the estimate, nearest first. */
const SEARCH_SPAN = 2;
const SEARCH_DAYS = [0, 1, -1, SEARCH_SPAN, -SEARCH_SPAN];
const NOON_HOUR = 12;
const PAD = 2;

interface JalaliParts {
  year: number;
  month: number;
  day: number;
}

const partsOf = (moment: Date): JalaliParts => {
  const parts = JALALI_PARTS.formatToParts(moment);
  const value = (type: string) =>
    Number(parts.find(part => part.type === type)?.value);
  return { year: value('year'), month: value('month'), day: value('day') };
};

const two = (value: number) => String(value).padStart(PAD, '0');

/** 2024-12-14 → 1403/09/24, for files read by Iranian packages. */
export const toJalaliDate = (isoDate: string | null): string => {
  if (!isoDate) return '';
  const { year, month, day } = partsOf(new Date(`${isoDate}T12:00:00Z`));
  return `${year}/${two(month)}/${two(day)}`;
};

const dayOfYear = (month: number, day: number) =>
  month <= FIRST_HALF_MONTHS
    ? (month - 1) * FIRST_HALF_DAYS + day - 1
    : FIRST_HALF_MONTHS * FIRST_HALF_DAYS +
      (month - FIRST_HALF_MONTHS - 1) * SECOND_HALF_DAYS +
      day -
      1;

/** 1403/09/24 → the Gregorian date at noon UTC, or null when it is no date. */
export const fromJalaliDate = (
  year: number,
  month: number,
  day: number
): Date | null => {
  const guess =
    Date.UTC(year + GREGORIAN_OFFSET, MARCH, FARVARDIN_START_DAY, NOON_HOUR) +
    dayOfYear(month, day) * MS_IN_DAY;
  for (const shift of SEARCH_DAYS) {
    const moment = new Date(guess + shift * MS_IN_DAY);
    const parts = partsOf(moment);
    if (parts.year === year && parts.month === month && parts.day === day) {
      return moment;
    }
  }
  return null;
};

const JALALI_TEXT = /^(1[34]\d{2})[/-](\d{1,2})[/-](\d{1,2})$/;

/** Reads a Jalali (1403/09/24) or ISO date; null when it is neither. */
export const parseFlexibleDate = (text: string): Date | null => {
  const jalali = JALALI_TEXT.exec(text.trim());
  if (jalali) {
    return fromJalaliDate(
      Number(jalali[1]),
      Number(jalali[2]),
      Number(jalali[3])
    );
  }
  const moment = new Date(text);
  return Number.isNaN(moment.getTime()) ? null : moment;
};
