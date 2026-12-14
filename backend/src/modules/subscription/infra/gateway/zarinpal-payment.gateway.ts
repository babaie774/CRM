import { ENVIRONMENT_CONFIG_KEY } from '@modules/base/core/domain/constant';
import { Environment } from '@modules/base/core/domain/interface';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import {
  ONLINE_PAYMENT_CLIENT,
  OnlinePaymentClientPort,
  PaymentStartInput,
  PaymentStartResult,
  PaymentVerifyResult,
} from '@modules/base/payment/domain/interface';

import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { SUBSCRIPTION_MESSAGES } from '../../domain/constant';
import { PaymentGatewayPort } from '../../domain/interface';

/** The platform's own Zarinpal merchant, for subscription invoices. */
@Injectable()
export class ZarinpalPaymentGateway implements PaymentGatewayPort {
  private readonly merchantId: string;

  constructor(
    config: ConfigService,
    @Inject(ONLINE_PAYMENT_CLIENT)
    private readonly client: OnlinePaymentClientPort
  ) {
    this.merchantId = config.getOrThrow<Environment>(
      ENVIRONMENT_CONFIG_KEY
    ).payment.merchantId;
  }

  isConfigured(): boolean {
    return this.merchantId !== '';
  }

  async start(input: PaymentStartInput): Promise<PaymentStartResult> {
    this.ensureReady();
    const result = await this.client.start(this.merchantId, input);
    if (!result) {
      throw AppException.badRequest(SUBSCRIPTION_MESSAGES.PAYMENT_START_FAILED);
    }
    return result;
  }

  verify(authority: string, amount: number): Promise<PaymentVerifyResult> {
    this.ensureReady();
    return this.client.verify(this.merchantId, authority, amount);
  }

  private ensureReady(): void {
    if (!this.isConfigured()) {
      throw AppException.badRequest(SUBSCRIPTION_MESSAGES.PAYMENT_NOT_READY);
    }
  }
}
