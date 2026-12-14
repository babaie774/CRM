import { Public } from '@modules/base/auth/presentation/decorator';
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

import { FINANCE_MESSAGES } from '../../domain/constant';
import {
  publicPayLinkEndpoint,
  startPayEndpoint,
  verifyPayEndpoint,
} from '../../use-case/config';
import {
  PayStartResponseDto,
  PublicPayLinkResponseDto,
  VerifyPayRequestDto,
} from '../../use-case/dto';
import { PublicPayService } from '../../use-case/service';

type LinkResponse = Promise<UnifiedGetResponse<PublicPayLinkResponseDto>>;

/** The pages behind /p/{token}: an invoice paid without logging in (18.16). */
@ApiTags('Invoice payment (public)')
@Controller('public/pay-links')
@Public()
export class PublicPayController {
  constructor(private readonly pay: PublicPayService) {}

  @Get(':token')
  @ApiEndpoint(publicPayLinkEndpoint())
  async get(@Param('token') token: string): LinkResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.pay.get(token),
      message: FINANCE_MESSAGES.PAY_LINK_LOADED,
    });
  }

  @Post(':token/start')
  @ApiEndpoint(startPayEndpoint())
  async start(
    @Param('token') token: string
  ): Promise<UnifiedGetResponse<PayStartResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.pay.start(token),
      message: FINANCE_MESSAGES.PAYMENT_STARTED,
      status: HttpStatus.CREATED,
    });
  }

  @Post(':token/verify')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(verifyPayEndpoint())
  async verify(
    @Param('token') token: string,
    @Body() body: VerifyPayRequestDto
  ): LinkResponse {
    const data = await this.pay.verify(token, body);
    return GetResponseFactory.createGetResponse({
      data,
      message: data.paidAt
        ? FINANCE_MESSAGES.PAYMENT_DONE
        : FINANCE_MESSAGES.PAYMENT_FAILED,
    });
  }
}
