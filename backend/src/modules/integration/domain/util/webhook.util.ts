import { createHmac, randomBytes } from 'node:crypto';
import { isIP } from 'node:net';

import {
  WEBHOOK_ACTIONS,
  WEBHOOK_ALL_EVENTS,
  WEBHOOK_ENTITY_TYPES,
  WEBHOOK_RETRY_MINUTES,
  WEBHOOK_SECRET_BYTES,
} from '../constant';

const MS_IN_MINUTE = 60_000;

export const createWebhookSecret = (): string =>
  `whsec_${randomBytes(WEBHOOK_SECRET_BYTES).toString('base64url')}`;

/** Hex HMAC-SHA256 of "<timestamp>.<body>"; sent as X-CRM-Signature: sha256=<hex>. */
export const signWebhook = (
  secret: string,
  timestamp: string,
  body: string
): string =>
  createHmac('sha256', secret).update(`${timestamp}.${body}`).digest('hex');

export const WEBHOOK_EVENT_NAMES: readonly string[] =
  WEBHOOK_ENTITY_TYPES.flatMap(type =>
    WEBHOOK_ACTIONS.map(action => `${type}.${action}`)
  );

export const isKnownWebhookEvent = (name: string): boolean =>
  name === WEBHOOK_ALL_EVENTS || WEBHOOK_EVENT_NAMES.includes(name);

export const isSubscribed = (events: string[], event: string): boolean =>
  events.includes(WEBHOOK_ALL_EVENTS) || events.includes(event);

/** When to try again after this many failed attempts; null = give up. */
export const nextRetryAt = (attempts: number, now: Date): Date | null => {
  const minutes = WEBHOOK_RETRY_MINUTES[attempts - 1];
  return minutes === undefined
    ? null
    : new Date(now.getTime() + minutes * MS_IN_MINUTE);
};

const PRIVATE_V4 = [
  /^0\./,
  /^10\./,
  /^127\./,
  /^169\.254\./,
  /^172\.(1[6-9]|2\d|3[01])\./,
  /^192\.168\./,
  /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./,
];

const IP_V4 = 4;
const IP_V6 = 6;
const MAPPED_V4_PREFIX = '::ffff:';

/** Loopback, private, link-local and unique-local addresses are never called. */
export const isPrivateAddress = (address: string): boolean => {
  const version = isIP(address);
  if (version === IP_V4) return PRIVATE_V4.some(range => range.test(address));
  if (version === IP_V6) {
    const lower = address.toLowerCase();
    if (lower.startsWith(MAPPED_V4_PREFIX)) {
      return isPrivateAddress(lower.slice(MAPPED_V4_PREFIX.length));
    }
    return (
      lower === '::' ||
      lower === '::1' ||
      lower.startsWith('fc') ||
      lower.startsWith('fd') ||
      lower.startsWith('fe80')
    );
  }
  return false;
};

/** https, no credentials, and not a private address or local name. */
export const isAllowedWebhookUrl = (raw: string): boolean => {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return false;
  }
  const host = url.hostname.replace(/^\[|\]$/g, '').toLowerCase();
  return (
    url.protocol === 'https:' &&
    !url.username &&
    !url.password &&
    host !== 'localhost' &&
    !host.endsWith('.localhost') &&
    !host.endsWith('.local') &&
    !isPrivateAddress(host)
  );
};
