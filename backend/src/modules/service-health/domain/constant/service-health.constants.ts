/** The health page looks at the last day. */
export const HEALTH_WINDOW_HOURS = 24;
/** The alert job looks at the last hour. */
export const ALERT_WINDOW_HOURS = 1;
/** Failures in the window that make a service "failing" when most calls fail. */
export const FAILING_MIN_COUNT = 3;
export const FAILING_RATIO = 0.5;
/** One alert per service and business in this many hours. */
export const ALERT_COOLDOWN_HOURS = 6;
export const HOUR_MS = 3_600_000;
export const SERVICE_HEALTH_LINK = '/settings/service-health';
