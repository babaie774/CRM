import { addDaysToDate } from '@modules/base/core/domain/util';

const MONTHS_IN_YEAR = 12;
const AVERAGE_MONTH_DAYS = 30.436875;
const SHORTEST_MONTH_DAYS = 29;
/** A month start is never further than this from the estimate. */
const MAX_STEPS = 40;

const PERSIAN_PARTS = new Intl.DateTimeFormat('en-u-ca-persian-nu-latn', {
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  timeZone: 'UTC',
});

interface JalaliDate {
  year: number;
  month: number;
  day: number;
}

const jalaliOf = (date: string): JalaliDate => {
  const parts = PERSIAN_PARTS.formatToParts(new Date(`${date}T12:00:00Z`));
  const read = (type: string): number =>
    Number(parts.find(part => part.type === type)?.value);
  return { year: read('year'), month: read('month'), day: read('day') };
};

const monthIndex = (value: JalaliDate): number =>
  value.year * MONTHS_IN_YEAR + value.month - 1;

/** The Gregorian date of the first day of a Jalali month, by month index. */
const firstDayOf = (target: number, estimate: string): string => {
  let date = estimate;
  for (let step = 0; step < MAX_STEPS; step += 1) {
    const current = jalaliOf(date);
    const index = monthIndex(current);
    if (index === target && current.day === 1) return date;
    date = addDaysToDate(date, index < target ? 1 : -1);
  }
  return date;
};

/**
 * Adds whole Jalali months, keeping the day of the month where it exists:
 * 31 Shahrivar plus one month is 30 Mehr (18.17).
 */
export const addJalaliMonths = (date: string, months: number): string => {
  const start = jalaliOf(date);
  const target = monthIndex(start) + months;
  const estimate = addDaysToDate(
    date,
    Math.round(months * AVERAGE_MONTH_DAYS) - (start.day - 1)
  );
  const first = firstDayOf(target, estimate);
  const nextFirst = firstDayOf(
    target + 1,
    addDaysToDate(first, SHORTEST_MONTH_DAYS)
  );
  let length = SHORTEST_MONTH_DAYS;
  while (addDaysToDate(first, length) !== nextFirst) length += 1;
  return addDaysToDate(first, Math.min(start.day, length) - 1);
};
