import { lookup } from 'node:dns/promises';

import { isPrivateAddress } from '@modules/base/core/domain/util';

import { Injectable } from '@nestjs/common';

import {
  WEBHOOK_ERROR_MAX_LENGTH,
  WEBHOOK_TIMEOUT_MS,
} from '../../domain/constant';
import { WebhookSenderPort, WebhookSendResult } from '../../domain/interface';

const PRIVATE_TARGET_ERROR = 'Target resolves to a private address';

/**
 * POSTs the event with fetch. The host is resolved first and refused when
 * any address is private (SSRF guard); redirects are not followed.
 */
@Injectable()
export class HttpWebhookSenderGateway implements WebhookSenderPort {
  async send(
    url: string,
    headers: Record<string, string>,
    body: string
  ): Promise<WebhookSendResult> {
    try {
      const addresses = await lookup(new URL(url).hostname, { all: true });
      if (addresses.some(entry => isPrivateAddress(entry.address))) {
        return failure(null, PRIVATE_TARGET_ERROR);
      }
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json', ...headers },
        body,
        redirect: 'manual',
        signal: AbortSignal.timeout(WEBHOOK_TIMEOUT_MS),
      });
      return response.ok
        ? { isDelivered: true, responseStatus: response.status, error: null }
        : failure(response.status, `HTTP ${response.status}`);
    } catch (error) {
      return failure(null, error instanceof Error ? error.message : 'error');
    }
  }
}

const failure = (status: number | null, error: string): WebhookSendResult => ({
  isDelivered: false,
  responseStatus: status,
  error: error.slice(0, WEBHOOK_ERROR_MAX_LENGTH),
});
