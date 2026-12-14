import { isPrivateAddress } from '@modules/base/core/domain/util';

import { WEBHOOK_RETRY_MINUTES } from '../constant';

import { createApiKey, hashApiKey } from './api-key.util';
import {
  isAllowedWebhookUrl,
  isKnownWebhookEvent,
  isSubscribed,
  nextRetryAt,
  signWebhook,
} from './webhook.util';

describe('api keys', () => {
  it('stores only a hash that matches the shown key', () => {
    const created = createApiKey();
    expect(created.key.startsWith(`${created.displayPrefix}_`)).toBe(true);
    expect(hashApiKey(created.key)).toBe(created.hash);
    expect(created.hash).toHaveLength(64);
  });
});

describe('webhook urls', () => {
  it('accepts public https only', () => {
    expect(isAllowedWebhookUrl('https://hooks.example.com/crm')).toBe(true);
    expect(isAllowedWebhookUrl('http://hooks.example.com')).toBe(false);
    expect(isAllowedWebhookUrl('https://localhost/x')).toBe(false);
    expect(isAllowedWebhookUrl('https://10.0.0.5/x')).toBe(false);
    expect(isAllowedWebhookUrl('https://[::1]/x')).toBe(false);
    expect(isAllowedWebhookUrl('https://user:pass@example.com')).toBe(false);
    expect(isAllowedWebhookUrl('not a url')).toBe(false);
  });

  it('knows private addresses', () => {
    expect(isPrivateAddress('172.20.1.1')).toBe(true);
    expect(isPrivateAddress('172.32.1.1')).toBe(false);
    expect(isPrivateAddress('::ffff:192.168.1.1')).toBe(true);
    expect(isPrivateAddress('8.8.8.8')).toBe(false);
  });
});

describe('webhook events and retries', () => {
  it('matches subscriptions', () => {
    expect(isKnownWebhookEvent('contact.create')).toBe(true);
    expect(isKnownWebhookEvent('session.login')).toBe(false);
    expect(isSubscribed(['*'], 'deal.update')).toBe(true);
    expect(isSubscribed(['contact.create'], 'deal.update')).toBe(false);
  });

  it('backs off, then gives up', () => {
    const now = new Date('2026-12-14T10:00:00Z');
    expect(nextRetryAt(1, now)?.toISOString()).toBe('2026-12-14T10:01:00.000Z');
    expect(nextRetryAt(WEBHOOK_RETRY_MINUTES.length + 1, now)).toBeNull();
  });

  it('signs timestamp and body', () => {
    expect(signWebhook('s', '1', '{}')).toBe(signWebhook('s', '1', '{}'));
    expect(signWebhook('s', '1', '{}')).not.toBe(signWebhook('s', '2', '{}'));
  });
});
