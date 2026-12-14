import { CloudOnly, Public } from '@modules/base/auth/presentation/decorator';
import { UnifiedGetResponse } from '@modules/base/response/domain/interface';
import { GetResponseFactory } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { SUBSCRIPTION_MESSAGES } from '../../domain/constant';
import {
  publicInvoiceEndpoint,
  startPaymentEndpoint,
  verifyPaymentEndpoint,
} from '../../use-case/config';
import {
  PaymentStartResponseDto,
  PublicInvoiceResponseDto,
  VerifyPaymentRequestDto,
} from '../../use-case/dto';
import { SubscriptionBillingService } from '../../use-case/service';

/** The pages behind /pay/{token}: pay without logging in (29.03). */
@ApiTags('Billing (public)')
@Controller('public/billing/invoices')
@CloudOnly()
@Public()
export class PublicBillingController {
  constructor(private readonly billing: SubscriptionBillingService) {}

  @Get(':token')
  @ApiEndpoint(publicInvoiceEndpoint())
  async get(
    @Param('token') token: string
  ): Promise<UnifiedGetResponse<PublicInvoiceResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.billing.getPublic(token),
      message: SUBSCRIPTION_MESSAGES.INVOICE_LOADED,
    });
  }

  @Post(':token/start')
  @ApiEndpoint(startPaymentEndpoint())
  async start(
    @Param('token') token: string
  ): Promise<UnifiedGetResponse<PaymentStartResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.billing.startPayment(token),
      message: SUBSCRIPTION_MESSAGES.PAYMENT_STARTED,
      status: HttpStatus.CREATED,
    });
  }

  @Post(':token/verify')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(verifyPaymentEndpoint())
  async verify(
    @Param('token') token: string,
    @Body() body: VerifyPaymentRequestDto
  ): Promise<UnifiedGetResponse<PublicInvoiceResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.billing.verifyPayment(token, body),
      message: SUBSCRIPTION_MESSAGES.PAYMENT_CHECKED,
    });
  }
}
