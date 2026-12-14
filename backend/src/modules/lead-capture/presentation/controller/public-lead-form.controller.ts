import { Public } from '@modules/base/auth/presentation/decorator';
import { UnifiedGetResponse } from '@modules/base/response/domain/interface';
import { GetResponseFactory } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Param,
  Post,
  Req,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { FastifyRequest } from 'fastify';

import { LEAD_FORM_MESSAGES } from '../../domain/constant';
import {
  getPublicFormEndpoint,
  submitPublicFormEndpoint,
} from '../../use-case/config';
import {
  PublicLeadFormResponseDto,
  SubmitLeadFormRequestDto,
  SubmitLeadFormResponseDto,
} from '../../use-case/dto';
import { LeadFormSubmitService } from '../../use-case/service';

/** The page behind /f/{token} and its embed (02.03). */
@ApiTags('Web forms')
@Controller('public/forms')
@Public()
export class PublicLeadFormController {
  constructor(private readonly forms: LeadFormSubmitService) {}

  @Get(':token')
  @ApiEndpoint(getPublicFormEndpoint())
  async get(
    @Param('token') token: string
  ): Promise<UnifiedGetResponse<PublicLeadFormResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.forms.findPublic(token),
      message: LEAD_FORM_MESSAGES.LOADED,
    });
  }

  @Post(':token')
  @ApiEndpoint(submitPublicFormEndpoint())
  async submit(
    @Param('token') token: string,
    @Body() body: SubmitLeadFormRequestDto,
    @Req() request: FastifyRequest
  ): Promise<UnifiedGetResponse<SubmitLeadFormResponseDto>> {
    const message = await this.forms.submit(token, body, request.ip);
    return GetResponseFactory.createGetResponse({
      data: { message },
      message: LEAD_FORM_MESSAGES.SUBMITTED,
      status: HttpStatus.CREATED,
    });
  }
}
