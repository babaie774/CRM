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
  Put,
  Req,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { FastifyRequest } from 'fastify';

import { LEAD_FORM_MESSAGES } from '../../domain/constant';
import {
  bookPublicFormEndpoint,
  getPublicFormEndpoint,
  slotsPublicFormEndpoint,
  startPublicFormEndpoint,
  stepPublicFormEndpoint,
  submitPublicFormEndpoint,
} from '../../use-case/config';
import {
  BookLeadFormSlotRequestDto,
  LeadFormBookedResponseDto,
  LeadFormDraftResponseDto,
  LeadFormSlotResponseDto,
  LeadFormStepRequestDto,
  PublicLeadFormResponseDto,
  SubmitLeadFormRequestDto,
  SubmitLeadFormResponseDto,
} from '../../use-case/dto';
import {
  LeadFormStepService,
  LeadFormSubmitService,
} from '../../use-case/service';

/** The page behind /f/{token} and its embed (02.03). */
@ApiTags('Web forms')
@Controller('public/forms')
@Public()
export class PublicLeadFormController {
  constructor(
    private readonly forms: LeadFormSubmitService,
    private readonly steps: LeadFormStepService
  ) {}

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

  @Post(':token/drafts')
  @ApiEndpoint(startPublicFormEndpoint())
  async start(
    @Param('token') token: string,
    @Body() body: SubmitLeadFormRequestDto,
    @Req() request: FastifyRequest
  ): Promise<UnifiedGetResponse<LeadFormDraftResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.steps.start(token, body, request.ip),
      message: LEAD_FORM_MESSAGES.STEP_SAVED,
      status: HttpStatus.CREATED,
    });
  }

  @Put(':token/drafts/:draftToken')
  @ApiEndpoint(stepPublicFormEndpoint())
  async step(
    @Param('token') token: string,
    @Param('draftToken') draftToken: string,
    @Body() body: LeadFormStepRequestDto
  ): Promise<UnifiedGetResponse<SubmitLeadFormResponseDto>> {
    const message = await this.steps.step(token, draftToken, body);
    return GetResponseFactory.createGetResponse({
      data: { message },
      message: LEAD_FORM_MESSAGES.STEP_SAVED,
    });
  }

  @Get(':token/slots')
  @ApiEndpoint(slotsPublicFormEndpoint())
  async slots(
    @Param('token') token: string
  ): Promise<UnifiedGetResponse<LeadFormSlotResponseDto[]>> {
    return GetResponseFactory.createGetResponse({
      data: await this.steps.slots(token),
      message: LEAD_FORM_MESSAGES.SLOTS_LOADED,
    });
  }

  @Post(':token/drafts/:draftToken/booking')
  @ApiEndpoint(bookPublicFormEndpoint())
  async book(
    @Param('token') token: string,
    @Param('draftToken') draftToken: string,
    @Body() body: BookLeadFormSlotRequestDto
  ): Promise<UnifiedGetResponse<LeadFormBookedResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.steps.book(token, draftToken, body.startsAt),
      message: LEAD_FORM_MESSAGES.BOOKED,
      status: HttpStatus.CREATED,
    });
  }
}
