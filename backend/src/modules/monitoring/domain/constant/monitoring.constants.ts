export const ERROR_MESSAGE_MAX = 500;
export const ERROR_STACK_MAX = 4000;
export const ERROR_ROUTE_MAX = 300;
export const APP_VERSION_MAX = 40;
export const FINGERPRINT_LENGTH = 40;
/** The same error is alerted again only after this many minutes. */
export const ERROR_ALERT_COOLDOWN_MINUTES = 30;
/** The alert job looks back this far for new errors. */
export const ERROR_ALERT_WINDOW_MINUTES = 5;
/** Events listed in one alert message. */
export const ALERT_EVENTS_MAX = 5;
/** Health checks that must fail in a row before a "down" alert. */
export const DOWN_AFTER_FAILURES = 2;
export const HEALTH_TIMEOUT_MS = 5000;
export const ALERT_SEND_TIMEOUT_MS = 10_000;
/** Durations kept for the response-time percentiles. */
export const DURATION_SAMPLES = 1000;
/** Browser error reports one address may send each minute. */
export const CLIENT_ERRORS_PER_MINUTE = 20;
export const MINUTE_MS = 60_000;
export const METRICS_TOKEN_HEADER = 'x-metrics-token';
export const SERVER_ERROR_STATUS = 500;
export const PERCENTILES = { p50: 0.5, p95: 0.95, p99: 0.99 } as const;
/** Addresses kept by the browser-report limit before it starts over. */
export const CLIENT_ADDRESSES_MAX = 10_000;
