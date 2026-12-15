import { PackageKey, RoleType } from '@modules/base/auth/domain/enum';
import {
  RequirePackage,
  Roles,
} from '@modules/base/auth/presentation/decorator';
import { IdParam } from '@modules/base/core/presentation/decorator';
import { UnifiedGetResponse } from '@modules/base/response/domain/interface';
import { GetResponseFactory } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { SALES_GROWTH_MESSAGES } from '../../domain/constant';
import {
  adjustLoyaltyEndpoint,
  loyaltyAccountEndpoint,
  loyaltyTopEndpoint,
} from '../../use-case/config';
import {
  AdjustLoyaltyRequestDto,
  LoyaltyAccountResponseDto,
  LoyaltyTopResponseDto,
} from '../../use-case/dto';
import { LoyaltyService } from '../../use-case/service';

type AccountResponse = Promise<UnifiedGetResponse<LoyaltyAccountResponseDto>>;

@ApiTags('Sales growth')
@Controller('loyalty')
@RequirePackage(PackageKey.MARKETING)
@Roles(RoleType.OWNER, RoleType.MANAGER)
export class LoyaltyController {
  constructor(private readonly loyalty: LoyaltyService) {}

  @Get('top')
  @ApiEndpoint(loyaltyTopEndpoint())
  async top(): Promise<UnifiedGetResponse<LoyaltyTopResponseDto[]>> {
    return GetResponseFactory.createGetResponse({
      data: await this.loyalty.top(),
      message: SALES_GROWTH_MESSAGES.LOYALTY_LOADED,
    });
  }

  @Get('contacts/:contactId')
  @Roles(RoleType.OWNER, RoleType.MANAGER, RoleType.AGENT)
  @ApiEndpoint(loyaltyAccountEndpoint())
  async account(@IdParam('contactId') contactId: string): AccountResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.loyalty.account(contactId),
      message: SALES_GROWTH_MESSAGES.LOYALTY_LOADED,
    });
  }

  @Post('contacts/:contactId/adjust')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(adjustLoyaltyEndpoint())
  async adjust(
    @IdParam('contactId') contactId: string,
    @Body() body: AdjustLoyaltyRequestDto
  ): AccountResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.loyalty.adjust(contactId, body),
      message: SALES_GROWTH_MESSAGES.LOYALTY_ADJUSTED,
    });
  }
}
