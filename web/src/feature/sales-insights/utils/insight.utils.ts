const PERCENT = 100;

/** Whole percent of part in total; 0 when total is 0. */
export const percentOf = (part: number, total: number): number =>
  total > 0 ? Math.round((part / total) * PERCENT) : 0;

/** One decimal place, for day averages. */
export const oneDecimal = (value: number): number =>
  Math.round(value * 10) / 10;
