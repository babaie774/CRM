export const REPORT_MAX_RANGE_DAYS = 366;

/** Call outcomes that count as "not reached" in the calls report (13.06). */
export const UNREACHED_CALL_OUTCOMES: readonly string[] = [
  'no_answer',
  'busy',
  'unreachable',
  'rejected',
];
