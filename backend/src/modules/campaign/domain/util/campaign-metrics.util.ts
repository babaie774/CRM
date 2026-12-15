/** Spend divided by a count, rounded; null when there is nothing to divide by. */
export const costPer = (spent: number, count: number): number | null =>
  count > 0 ? Math.round(spent / count) : null;

/** Share as a whole percent; null when the base is empty. */
export const percentOf = (part: number, whole: number): number | null =>
  whole > 0 ? Math.round((part / whole) * 100) : null;

/** utm_campaign values compare in lower case without spaces around. */
export const normalizeUtm = (value: string | null | undefined): string | null =>
  value?.trim().toLowerCase() || null;
