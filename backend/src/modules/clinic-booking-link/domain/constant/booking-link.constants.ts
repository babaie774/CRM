export const BOOKING_LINK_TOKEN_BYTES = 24;
export const BOOKING_LINK_TOKEN_PATTERN = /^[a-f0-9]{48}$/;
export const BOOKING_LINK_NAME_MAX_LENGTH = 80;
export const BOOKING_LINK_REF_MAX_LENGTH = 80;
export const BOOKING_LINK_SECRET_MIN_LENGTH = 16;
export const BOOKING_LINK_SECRET_MAX_LENGTH = 500;
export const BOOKING_LINK_ERROR_MAX_LENGTH = 300;
export const BOOKING_LINK_MAX_DOCTORS = 50;
export const BOOKING_LINK_MAX_DAYS = 60;
/** Bookings in one webhook call. */
export const BOOKING_LINK_BATCH_MAX = 50;
export const BOOKING_LINK_TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
export const WEEKDAY_MAX = 6;
/** Header names, lower case as Fastify gives them. */
export const BOOKING_LINK_SECRET_HEADER = 'x-webhook-secret';
