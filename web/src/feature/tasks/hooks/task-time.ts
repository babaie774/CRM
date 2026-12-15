/** datetime-local value to an ISO time, or null when empty. */
export const toIso = (value: string): string | null =>
  value ? new Date(value).toISOString() : null;

/** An ISO time as a datetime-local value. */
export const toLocalInput = (iso: string | null): string => {
  if (!iso) return '';
  const date = new Date(iso);
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
};
