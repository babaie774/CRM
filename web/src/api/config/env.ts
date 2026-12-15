// The only place that reads environment values (security-env.mdc).
// NEXT_PUBLIC_* values are inlined into the browser bundle at build time.
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? '';
/** Sent with support chats and browser error reports (29.07, 16.17). */
export const APP_VERSION = process.env.NEXT_PUBLIC_APP_VERSION || 'dev';
