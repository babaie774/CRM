import { RoleType } from '@modules/base/auth/domain/enum';
import { CloudOnly, Roles } from '@modules/base/auth/presentation/decorator';
import { UnifiedGetResponse } from '@modules/base/response/domain/interface';
import { GetResponseFactory } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import { Body, Controller, Get, HttpStatus, Patch, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { SUBSCRIPTION_MESSAGES } from '../../domain/constant';
import {
  tenantAutoRenewEndpoint,
  tenantInvoiceEndpoint,
  tenantSubscriptionEndpoint,
} from '../../use-case/config';
import {
  IssueInvoiceRequestDto,
  SubscriptionInvoiceResponseDto,
  SubscriptionResponseDto,
  TenantSubscriptionResponseDto,
  UpdateAutoRenewRequestDto,
} from '../../use-case/dto';
import { TenantSubscriptionService } from '../../use-case/service';

/** The business's own subscription (29.02, 29.03, 29.04). */
@ApiTags('Subscription')
@Controller('subscription')
@CloudOnly()
export class TenantSubscriptionController {
  constructor(private readonly subscription: TenantSubscriptionService) {}

  @Get()
  @Roles(RoleType.OWNER, RoleType.MANAGER)
  @ApiEndpoint(tenantSubscriptionEndpoint())
  async overview(): Promise<UnifiedGetResponse<TenantSubscriptionResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.subscription.overview(),
      message: SUBSCRIPTION_MESSAGES.SUBSCRIPTION_LOADED,
    });
  }

  @Post('invoices')
  @Roles(RoleType.OWNER)
  @ApiEndpoint(tenantInvoiceEndpoint())
  async requestInvoice(
    @Body() body: IssueInvoiceRequestDto
  ): Promise<UnifiedGetResponse<SubscriptionInvoiceResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.subscription.requestInvoice(body),
      message: SUBSCRIPTION_MESSAGES.INVOICE_ISSUED,
      status: HttpStatus.CREATED,
    });
  }

  @Patch()
  @Roles(RoleType.OWNER)
  @ApiEndpoint(tenantAutoRenewEndpoint())
  async setAutoRenew(
    @Body() body: UpdateAutoRenewRequestDto
  ): Promise<UnifiedGetResponse<SubscriptionResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.subscription.setAutoRenew(body.isAutoRenew),
      message: SUBSCRIPTION_MESSAGES.SUBSCRIPTION_SAVED,
    });
  }
}
