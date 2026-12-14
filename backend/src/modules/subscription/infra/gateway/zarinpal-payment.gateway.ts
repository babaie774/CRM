import { ENVIRONMENT_CONFIG_KEY } from '@modules/base/core/domain/constant';
import { Environment } from '@modules/base/core/domain/interface';
import { AppException } from '@modules/base/error-monitoring/domain/exception';

import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import {
  PAYMENT_HTTP_TIMEOUT_MS,
  PAYMENT_OK_CODES,
  SUBSCRIPTION_MESSAGES,
} from '../../domain/constant';
import {
  PaymentGatewayPort,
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

/** Zarinpal payment gateway, API v4. Amounts are rials. */
@Injectable()
export class ZarinpalPaymentGateway implements PaymentGatewayPort {
  private readonly logger = new Logger(ZarinpalPaymentGateway.name);
  private readonly merchantId: string;
  private readonly baseUrl: string;

  constructor(config: ConfigService) {
    const { payment } = config.getOrThrow<Environment>(ENVIRONMENT_CONFIG_KEY);
    this.merchantId = payment.merchantId;
    this.baseUrl = payment.gatewayUrl.replace(/\/+$/, '');
  }

  isConfigured(): boolean {
    return this.merchantId !== '';
  }

  async start(input: PaymentStartInput): Promise<PaymentStartResult> {
    const answer = await this.post(REQUEST_PATH, {
      merchant_id: this.merchantId,
      amount: input.amount,
      description: input.description,
      callback_url: input.callbackUrl,
      ...(input.mobile ? { metadata: { mobile: input.mobile } } : {}),
    });
    const authority = answer?.data?.authority;
    if (!authority || !PAYMENT_OK_CODES.includes(answer.data?.code ?? 0)) {
      throw AppException.badRequest(SUBSCRIPTION_MESSAGES.PAYMENT_START_FAILED);
    }
    return {
      authority,
      redirectUrl: `${this.baseUrl}${START_PAY_PATH}${authority}`,
    };
  }

  async verify(
    authority: string,
    amount: number
  ): Promise<PaymentVerifyResult> {
    const answer = await this.post(VERIFY_PATH, {
      merchant_id: this.merchantId,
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
    if (!this.isConfigured()) {
      throw AppException.badRequest(SUBSCRIPTION_MESSAGES.PAYMENT_NOT_READY);
    }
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
