import { lookup } from 'node:dns/promises';

import { isPrivateAddress } from '@modules/base/core/domain/util';

import { Injectable } from '@nestjs/common';

import {
  FINANCE_ERROR_MAX_LENGTH,
  TAX_HTTP_TIMEOUT_MS,
} from '../../domain/constant';
import {
  TaxBridgeEndpoint,
  TaxGatewayPort,
  TaxInquiryResult,
  TaxPayload,
  TaxSendResult,
} from '../../domain/interface';

const HTTP_CONFLICT = 409;
const KNOWN_STATUSES = ['accepted', 'rejected', 'pending'];

interface SendBody {
  referenceNumber?: unknown;
}

interface InquiryBody {
  status?: unknown;
  errors?: unknown;
}

const describeErrors = (value: unknown): string | null => {
  if (value === undefined || value === null || value === '') return null;
  const text = typeof value === 'string' ? value : JSON.stringify(value);
  return text.slice(0, FINANCE_ERROR_MAX_LENGTH);
};

/**
 * The JSON contract of the tax bridge (18.18). The bridge is a trusted
 * provider or the business's own signer; it holds the private
 * key, signs and encrypts for the tax system, and serves:
 *   POST {base}/invoices  body: { taxId, invoice: { header, body, payments } };
 *                         Idempotency-Key = taxId; 2xx or 409 with { referenceNumber }
 *   GET  {base}/invoices/{referenceNumber} -> { status: accepted|rejected|pending, errors }
 * Private addresses are refused; redirects are not followed.
 */
@Injectable()
export class HttpJsonTaxGateway implements TaxGatewayPort {
  async send(
    endpoint: TaxBridgeEndpoint,
    taxId: string,
    payload: TaxPayload
  ): Promise<TaxSendResult> {
    const response = await this.call(endpoint, '/invoices', {
      method: 'POST',
      headers: { 'idempotency-key': taxId },
      body: JSON.stringify({ taxId, invoice: payload }),
    });
    if (!response.ok && response.status !== HTTP_CONFLICT) {
      throw new Error(await this.describe(response));
    }
    const body = (await response.json().catch(() => ({}))) as SendBody;
    if (typeof body.referenceNumber !== 'string' || !body.referenceNumber) {
      throw new Error('Bridge answered without a referenceNumber');
    }
    return { referenceNumber: body.referenceNumber };
  }

  async inquire(
    endpoint: TaxBridgeEndpoint,
    referenceNumber: string
  ): Promise<TaxInquiryResult> {
    const response = await this.call(
      endpoint,
      `/invoices/${encodeURIComponent(referenceNumber)}`,
      { method: 'GET' }
    );
    if (!response.ok) throw new Error(await this.describe(response));
    const body = (await response.json().catch(() => ({}))) as InquiryBody;
    const status = String(body.status ?? '').toLowerCase();
    return {
      status: KNOWN_STATUSES.includes(status)
        ? (status as TaxInquiryResult['status'])
        : 'pending',
      errors: describeErrors(body.errors),
    };
  }

  private async call(
    endpoint: TaxBridgeEndpoint,
    path: string,
    init: { method: string; headers?: Record<string, string>; body?: string }
  ): Promise<Response> {
    const url = new URL(`${endpoint.baseUrl.replace(/\/+$/, '')}${path}`);
    const addresses = await lookup(url.hostname, { all: true });
    if (addresses.some(entry => isPrivateAddress(entry.address))) {
      throw new Error('Target resolves to a private address');
    }
    return fetch(url, {
      method: init.method,
      headers: {
        accept: 'application/json',
        'content-type': 'application/json',
        ...(endpoint.token
          ? { authorization: `Bearer ${endpoint.token}` }
          : {}),
        ...init.headers,
      },
      body: init.body,
      redirect: 'manual',
      signal: AbortSignal.timeout(TAX_HTTP_TIMEOUT_MS),
    });
  }

  private async describe(response: Response): Promise<string> {
    const text = await response.text().catch(() => '');
    return `HTTP ${response.status} ${text}`.slice(0, FINANCE_ERROR_MAX_LENGTH);
  }
}
