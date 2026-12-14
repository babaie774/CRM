/** Constants of the usual Solar Hijri to Gregorian arithmetic. */
const YEAR_OFFSET = 1595;
const DAY_OFFSET = -355668;
const DAYS_IN_YEAR = 365;
const CYCLE_YEARS = 33;
const LEAPS_PER_CYCLE = 8;
const CYCLE_SHIFT = 3;
const LEAP_EVERY = 4;
const FIRST_HALF_MONTHS = 6;
const LONG_MONTH = 31;
const SHORT_MONTH = 30;
const FIRST_HALF_DAYS = FIRST_HALF_MONTHS * LONG_MONTH;
const DAYS_IN_400_YEARS = 146097;
const DAYS_IN_100_YEARS = 36524;
const DAYS_IN_4_YEARS = 1461;
const YEARS_400 = 400;
const YEARS_100 = 100;
const FEBRUARY = 28;
/** Gregorian month lengths; February is set per year. */
const MONTH_LENGTHS = [
  LONG_MONTH,
  FEBRUARY,
  LONG_MONTH,
  SHORT_MONTH,
  LONG_MONTH,
  SHORT_MONTH,
  LONG_MONTH,
  LONG_MONTH,
  SHORT_MONTH,
  LONG_MONTH,
  SHORT_MONTH,
  LONG_MONTH,
];

const isGregorianLeap = (year: number): boolean =>
  (year % LEAP_EVERY === 0 && year % YEARS_100 !== 0) || year % YEARS_400 === 0;

const pad = (value: number): string => String(value).padStart(2, '0');

/**
 * Solar Hijri to Gregorian, the arithmetic used by most Iranian software
 * (valid for 1200–1600 SH). Returns YYYY-MM-DD.
 */
export const jalaliToGregorian = (
  jalaliYear: number,
  jalaliMonth: number,
  jalaliDay: number
): string => {
  const year = jalaliYear + YEAR_OFFSET;
  let days =
    DAY_OFFSET +
    DAYS_IN_YEAR * year +
    Math.floor(year / CYCLE_YEARS) * LEAPS_PER_CYCLE +
    Math.floor(((year % CYCLE_YEARS) + CYCLE_SHIFT) / LEAP_EVERY) +
    jalaliDay +
    (jalaliMonth <= FIRST_HALF_MONTHS
      ? (jalaliMonth - 1) * LONG_MONTH
      : (jalaliMonth - FIRST_HALF_MONTHS - 1) * SHORT_MONTH + FIRST_HALF_DAYS);
  let gregorianYear = YEARS_400 * Math.floor(days / DAYS_IN_400_YEARS);
  days %= DAYS_IN_400_YEARS;
  if (days > DAYS_IN_100_YEARS) {
    days -= 1;
    gregorianYear += YEARS_100 * Math.floor(days / DAYS_IN_100_YEARS);
    days %= DAYS_IN_100_YEARS;
    if (days >= DAYS_IN_YEAR) days += 1;
  }
  gregorianYear += LEAP_EVERY * Math.floor(days / DAYS_IN_4_YEARS);
  days %= DAYS_IN_4_YEARS;
  if (days > DAYS_IN_YEAR) {
    gregorianYear += Math.floor((days - 1) / DAYS_IN_YEAR);
    days = (days - 1) % DAYS_IN_YEAR;
  }
  const lengths = [...MONTH_LENGTHS];
  if (isGregorianLeap(gregorianYear)) lengths[1] = FEBRUARY + 1;
  let day = days + 1;
  let month = 0;
  while (month < lengths.length && day > lengths[month]) {
    day -= lengths[month];
    month += 1;
  }
  return `${gregorianYear}-${pad(month + 1)}-${pad(day)}`;
};
