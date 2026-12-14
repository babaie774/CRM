import { RoleType } from '@modules/base/auth/domain/enum';
import { Roles } from '@modules/base/auth/presentation/decorator';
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
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { FINANCE_MESSAGES } from '../../domain/constant';
import {
  cancelPayLinkEndpoint,
  createPayLinkEndpoint,
  listPayLinksEndpoint,
} from '../../use-case/config';
import {
  CreatePayLinkRequestDto,
  PayLinkQueryRequestDto,
  PayLinkResponseDto,
} from '../../use-case/dto';
import { PayLinkService } from '../../use-case/service';

@ApiTags('Finance')
@Controller('finance/pay-links')
@Roles(RoleType.OWNER, RoleType.MANAGER)
export class PayLinkController {
  constructor(private readonly payLinks: PayLinkService) {}

  @Get()
  @ApiEndpoint(listPayLinksEndpoint())
  async list(
    @Query() query: PayLinkQueryRequestDto
  ): Promise<UnifiedGetResponse<PayLinkResponseDto[]>> {
    return GetResponseFactory.createGetResponse({
      data: await this.payLinks.findForInvoice(query.invoiceId),
      message: FINANCE_MESSAGES.PAY_LINKS_LOADED,
    });
  }

  @Post()
  @ApiEndpoint(createPayLinkEndpoint())
  async create(
    @Body() body: CreatePayLinkRequestDto
  ): Promise<UnifiedGetResponse<PayLinkResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.payLinks.create(body),
      message: body.isSendSms
        ? FINANCE_MESSAGES.PAY_LINK_SENT
        : FINANCE_MESSAGES.PAY_LINK_CREATED,
      status: HttpStatus.CREATED,
    });
  }

  @Post(':id/cancel')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(cancelPayLinkEndpoint())
  async cancel(
    @IdParam() id: string
  ): Promise<UnifiedGetResponse<PayLinkResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.payLinks.cancel(id),
      message: FINANCE_MESSAGES.PAY_LINK_CANCELLED,
    });
  }
}
