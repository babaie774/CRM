import { createHmac, randomBytes } from 'node:crypto';

import { isPublicHttpsUrl } from '@modules/base/core/domain/util';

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

/** https, no credentials, and not a private address or local name. */
export const isAllowedWebhookUrl = (raw: string): boolean =>
  isPublicHttpsUrl(raw);
