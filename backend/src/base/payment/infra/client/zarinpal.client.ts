import { ENVIRONMENT_CONFIG_KEY } from '@modules/base/core/domain/constant';
import { Environment } from '@modules/base/core/domain/interface';

import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import {
  PAYMENT_HTTP_TIMEOUT_MS,
  PAYMENT_OK_CODES,
} from '../../domain/constant';
import {
  OnlinePaymentClientPort,
  PaymentStartInput,
  PaymentStartResult,
  PaymentVerifyResult,
} from '../../domain/interface';

interface ZarinpalAnswer {
  data?: { code?: number; authority?: string; ref_id?: number | string };
  errors?: unknown;
}

const REQUEST_PATH = '/pg/v4/payment/request.json';
const VERIFY_PATH = '/pg/v4/payment/verify.json';
const START_PAY_PATH = '/pg/StartPay/';

/**
 * Zarinpal API v4 for any merchant: the platform's own (subscriptions) or a
 * business's (its invoices). Amounts are rials. Returns null when the
 * gateway refuses or cannot be reached; the caller chooses the message.
 */
@Injectable()
export class ZarinpalClient implements OnlinePaymentClientPort {
  private readonly logger = new Logger(ZarinpalClient.name);
  private readonly baseUrl: string;

  constructor(config: ConfigService) {
    const { payment } = config.getOrThrow<Environment>(ENVIRONMENT_CONFIG_KEY);
    this.baseUrl = payment.gatewayUrl.replace(/\/+$/, '');
  }

  async start(
    merchantId: string,
    input: PaymentStartInput
  ): Promise<PaymentStartResult | null> {
    const answer = await this.post(REQUEST_PATH, {
      merchant_id: merchantId,
      amount: input.amount,
      description: input.description,
      callback_url: input.callbackUrl,
      ...(input.mobile ? { metadata: { mobile: input.mobile } } : {}),
    });
    const authority = answer?.data?.authority;
    if (!authority || !PAYMENT_OK_CODES.includes(answer.data?.code ?? 0)) {
      return null;
    }
    return {
      authority,
      redirectUrl: `${this.baseUrl}${START_PAY_PATH}${authority}`,
    };
  }

  async verify(
    merchantId: string,
    authority: string,
    amount: number
  ): Promise<PaymentVerifyResult> {
    const answer = await this.post(VERIFY_PATH, {
      merchant_id: merchantId,
      authority,
      amount,
    });
    const code = answer?.data?.code ?? 0;
    const refId = answer?.data?.ref_id;
    return {
      isPaid: PAYMENT_OK_CODES.includes(code),
      refId: refId === undefined ? null : String(refId),
    };
  }

  private async post(
    path: string,
    body: object
  ): Promise<ZarinpalAnswer | null> {
    try {
      const response = await fetch(`${this.baseUrl}${path}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(PAYMENT_HTTP_TIMEOUT_MS),
      });
      return (await response.json()) as ZarinpalAnswer;
    } catch (error) {
      this.logger.warn(
        `Payment gateway call failed: ${error instanceof Error ? error.message : String(error)}`
      );
      return null;
    }
  }
}
