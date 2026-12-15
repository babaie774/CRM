/** Header the offline outbox of the web panel sends with each saved change (15.14). */
export const IDEMPOTENCY_HEADER = 'idempotency-key';
export const IDEMPOTENCY_KEY_MAX = 80;
export const IDEMPOTENCY_PATH_MAX = 300;
/** Keys older than this are removed by the worker. */
export const IDEMPOTENCY_KEEP_DAYS = 7;
export const DAY_MS = 86_400_000;
export const IDEMPOTENT_METHODS = ['POST', 'PUT', 'PATCH'] as const;
