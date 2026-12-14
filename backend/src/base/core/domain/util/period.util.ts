const MS_IN_DAY = 86_400_000;

export interface Period {
  from: Date;
  /** Exclusive. */
  to: Date;
}

/** [from, to] as whole days: from 00:00 of the first day to 00:00 after the last (UTC dates). */
export const toPeriod = (fromDate: string, toDate: string): Period => {
  const from = new Date(`${fromDate}T00:00:00Z`);
  const to = new Date(new Date(`${toDate}T00:00:00Z`).getTime() + MS_IN_DAY);
  return { from, to };
};

export const periodDays = (period: Period): number =>
  Math.round((period.to.getTime() - period.from.getTime()) / MS_IN_DAY);

/** The same number of days right before the period, for "compared with" figures. */
export const previousPeriod = (period: Period): Period => {
  const length = period.to.getTime() - period.from.getTime();
  return { from: new Date(period.from.getTime() - length), to: period.from };
};

/** Percent change, one decimal; null when there is nothing to compare with. */
export const percentChange = (
  current: number,
  previous: number
): number | null => {
  if (previous === 0) return null;
  return Math.round(((current - previous) / previous) * 1000) / 10;
};
