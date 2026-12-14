import { lookup } from 'node:dns/promises';

import { isPrivateAddress } from '@modules/base/core/domain/util';
import {
  ENVIRONMENT_CONFIG_KEY,
  Environment,
} from '@modules/base/core/infra/config';

import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import {
  DIALER_ERROR_MAX_LENGTH,
  DIALER_TIMEOUT_MS,
} from '../../domain/constant';
import {
  CallDialerPort,
  DialerEndpoint,
  DialRequest,
} from '../../domain/interface';

/**
 * Click to call over one JSON request (06.03). The bridge in front of the
 * phone system (for Issabel, a small AMI Originate script) serves:
 *   POST {url}  body: { callId, extension, number }  Bearer token
 * and answers 2xx once it has rung the extension. It then reports the call
 * to the events URL with crmCallId = callId. Private addresses are refused
 * unless TELEPHONY_ALLOW_PRIVATE_DIALER is true (the PBX sits on the LAN).
 */
@Injectable()
export class HttpJsonDialerGateway implements CallDialerPort {
  private readonly allowPrivate: boolean;

  constructor(config: ConfigService) {
    this.allowPrivate = config.getOrThrow<Environment>(
      ENVIRONMENT_CONFIG_KEY
    ).telephony.allowPrivateDialer;
  }

  async dial(endpoint: DialerEndpoint, request: DialRequest): Promise<void> {
    const url = new URL(endpoint.url);
    if (!this.allowPrivate) {
      const addresses = await lookup(url.hostname, { all: true });
      if (addresses.some(entry => isPrivateAddress(entry.address))) {
        throw new Error('Dialer resolves to a private address');
      }
    }
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        ...(endpoint.token
          ? { authorization: `Bearer ${endpoint.token}` }
          : {}),
      },
      body: JSON.stringify(request),
      redirect: 'manual',
      signal: AbortSignal.timeout(DIALER_TIMEOUT_MS),
    });
    if (!response.ok) {
      const body = await response.text().catch(() => '');
      throw new Error(
        `HTTP ${response.status} ${body}`.slice(0, DIALER_ERROR_MAX_LENGTH)
      );
    }
  }
}
