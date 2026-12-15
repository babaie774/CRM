import { lookup } from 'node:dns/promises';

import { isPrivateAddress } from '@modules/base/core/domain/util';

import { Injectable } from '@nestjs/common';

import {
  ACCOUNTING_ERROR_MAX_LENGTH,
  ACCOUNTING_TIMEOUT_MS,
} from '../../domain/constant';
import { AccountingProvider } from '../../domain/enum';
import {
  AccountingConnectorPort,
  AccountingDocument,
  AccountingEndpoint,
  AccountingSendResult,
  ExternalBalance,
  ExternalSettlement,
} from '../../domain/interface';

const HTTP_CONFLICT = 409;

interface SendResponseBody {
  externalRef?: unknown;
  counterpartyCode?: unknown;
}

interface SettlementBody {
  reference?: unknown;
  invoiceRef?: unknown;
  invoiceNumber?: unknown;
  amount?: unknown;
  paidAt?: unknown;
}

interface BalanceBody {
  invoiceRef?: unknown;
  invoiceNumber?: unknown;
  balance?: unknown;
}

const text = (value: unknown): string | null =>
  typeof value === 'string' && value ? value : null;

const number = (value: unknown): number | null =>
  typeof value === 'number' && Number.isFinite(value) ? value : null;

/**
 * The JSON contract every API adapter speaks (26.01). The accounting
 * software, or a small bridge in front of it, serves:
 *   POST {base}/documents   body: a document; Idempotency-Key header;
 *                           2xx or 409 (already booked) with { externalRef }
 *   GET  {base}/settlements?since=ISO  -> [{ reference, invoiceRef, invoiceNumber, amount, paidAt }]
 *   GET  {base}/balances               -> [{ invoiceRef, invoiceNumber, balance }]
 * Private addresses are refused, as for webhooks; redirects are not followed.
 */
@Injectable()
export class HttpJsonAccountingGateway implements AccountingConnectorPort {
  readonly provider = AccountingProvider.HTTP_JSON;

  async send(
    endpoint: AccountingEndpoint,
    document: AccountingDocument
  ): Promise<AccountingSendResult> {
    const response = await this.call(endpoint, '/documents', {
      method: 'POST',
      headers: { 'idempotency-key': document.idempotencyKey },
      body: JSON.stringify(document),
    });
    if (!response.ok && response.status !== HTTP_CONFLICT) {
      throw new Error(await this.describe(response));
    }
    const body = (await response.json().catch(() => ({}))) as SendResponseBody;
    return {
      externalRef: text(body.externalRef),
      counterpartyCode: text(body.counterpartyCode),
      isDeferred: false,
    };
  }

  async pullSettlements(
    endpoint: AccountingEndpoint,
    since: Date | null
  ): Promise<ExternalSettlement[]> {
    const query = since
      ? `?since=${encodeURIComponent(since.toISOString())}`
      : '';
    const rows = await this.getList<SettlementBody>(
      endpoint,
      `/settlements${query}`
    );
    return rows.flatMap(row => {
      const reference = text(row.reference);
      const amount = number(row.amount);
      const paidAt = new Date(String(row.paidAt));
      if (!reference || amount === null || Number.isNaN(paidAt.getTime())) {
        return [];
      }
      return [
        {
          reference,
          invoiceRef: text(row.invoiceRef),
          invoiceNumber: number(row.invoiceNumber),
          amount,
          paidAt,
        },
      ];
    });
  }

  async pullBalances(endpoint: AccountingEndpoint): Promise<ExternalBalance[]> {
    const rows = await this.getList<BalanceBody>(endpoint, '/balances');
    return rows.flatMap(row => {
      const balance = number(row.balance);
      return balance === null
        ? []
        : [
            {
              invoiceRef: text(row.invoiceRef),
              invoiceNumber: number(row.invoiceNumber),
              balance,
            },
          ];
    });
  }

  private async getList<T>(
    endpoint: AccountingEndpoint,
    path: string
  ): Promise<T[]> {
    const response = await this.call(endpoint, path, { method: 'GET' });
    if (!response.ok) throw new Error(await this.describe(response));
    const body: unknown = await response.json();
    return Array.isArray(body) ? (body as T[]) : [];
  }

  private async call(
    endpoint: AccountingEndpoint,
    path: string,
    init: { method: string; headers?: Record<string, string>; body?: string }
  ): Promise<Response> {
    if (!endpoint.baseUrl) throw new Error('Connection has no URL');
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
        ...(endpoint.apiToken
          ? { authorization: `Bearer ${endpoint.apiToken}` }
          : {}),
        ...init.headers,
      },
      body: init.body,
      redirect: 'manual',
      signal: AbortSignal.timeout(ACCOUNTING_TIMEOUT_MS),
    });
  }

  private async describe(response: Response): Promise<string> {
    const body = await response.text().catch(() => '');
    return `HTTP ${response.status} ${body}`.slice(
      0,
      ACCOUNTING_ERROR_MAX_LENGTH
    );
  }
}
