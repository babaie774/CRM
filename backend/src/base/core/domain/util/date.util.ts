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
