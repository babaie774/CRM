const ISO_DATE_LENGTH = 10;
const MS_IN_MINUTE = 60_000;

/** YYYY-MM-DD of a moment in the server time zone (TZ, Asia/Tehran in production). */
export const toDateOnly = (moment: Date): string => {
  const local = new Date(
    moment.getTime() - moment.getTimezoneOffset() * MS_IN_MINUTE
  );
  return local.toISOString().slice(0, ISO_DATE_LENGTH);
};

export const todayDateOnly = (): string => toDateOnly(new Date());

/** Adds whole months to a YYYY-MM-DD date. */
export const addMonthsToDate = (date: string, months: number): string => {
  const moment = new Date(`${date}T12:00:00`);
  moment.setMonth(moment.getMonth() + months);
  return toDateOnly(moment);
};

export const addDaysToDate = (date: string, days: number): string => {
  const moment = new Date(`${date}T12:00:00`);
  moment.setDate(moment.getDate() + days);
  return toDateOnly(moment);
};

const MS_IN_DAY = 86_400_000;
const PERSIAN_DAY_FORMAT = new Intl.DateTimeFormat('en-u-ca-persian-nu-latn', {
  day: 'numeric',
});

/** Midnight (server time zone) of the first day of the Jalali month of a moment. */
export const jalaliMonthStart = (moment: Date): Date => {
  const dayOfMonth = Number(PERSIAN_DAY_FORMAT.format(moment));
  const midnight = new Date(`${toDateOnly(moment)}T00:00:00`);
  return new Date(midnight.getTime() - (dayOfMonth - 1) * MS_IN_DAY);
};
