export const API_KEY_PREFIX = 'crm';
export const API_KEY_ID_BYTES = 6;
export const API_KEY_SECRET_BYTES = 24;
export const API_KEY_NAME_MAX_LENGTH = 60;
export const API_KEY_MAX_ACTIVE = 20;
/** A test key (16.15) is read-only and lasts this many days. */
export const API_KEY_TEST_DAYS = 7;
/** lastUsedAt is written at most this often per key. */
export const API_KEY_TOUCH_INTERVAL_MS = 60_000;

export const WEBHOOK_MAX_PER_TENANT = 10;
export const WEBHOOK_URL_MAX_LENGTH = 500;
export const WEBHOOK_SECRET_BYTES = 32;
export const WEBHOOK_TIMEOUT_MS = 10_000;
export const WEBHOOK_BATCH_SIZE = 50;
export const WEBHOOK_ERROR_MAX_LENGTH = 300;
/** Wait before retry n (minutes); after the last one the delivery fails. */
export const WEBHOOK_RETRY_MINUTES: readonly number[] = [1, 5, 30, 120, 720];
export const WEBHOOK_TEST_EVENT = 'webhook.test';
export const WEBHOOK_ALL_EVENTS = '*';

/** Record types whose changes can be sent; event name = <type>.<action>. */
export const WEBHOOK_ENTITY_TYPES: readonly string[] = [
  'contact',
  'deal',
  'task',
  'ticket',
  'appointment',
  'order',
  'invoice',
  'payment',
  'attachment',
  'lead',
  'cheque',
];
export const WEBHOOK_ACTIONS: readonly string[] = [
  'create',
  'update',
  'delete',
  'restore',
  'merge',
];
export const WEBHOOK_USER_AGENT = 'crm-webhooks/1';
