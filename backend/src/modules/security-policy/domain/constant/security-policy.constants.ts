/** Shortest and longest keep period an owner may set, in days (12.11). */
export const KEEP_DAYS_MIN = 30;
export const KEEP_DAYS_MAX = 3650;
/** Fixed rules the panel shows next to the editable ones. */
export const TRASH_KEEP_DAYS = 30;
export const BACKUP_KEEP_DAYS = 14;
/** Rows removed per statement, so one purge never locks a table for long. */
export const PURGE_BATCH_SIZE = 5000;
