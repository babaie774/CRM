import { RoleType, AccessSection } from '@modules/base/auth/domain/enum';
import { Roles, AccessArea } from '@modules/base/auth/presentation/decorator';
import { IdParam } from '@modules/base/core/presentation/decorator';
import {
  UnifiedGetResponse,
  UnifiedPaginatedResponse,
} from '@modules/base/response/domain/interface';
import {
  GetResponseFactory,
  PaginatedResponseFactory,
} from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import { Body, Controller, Get, Post, Put, Query } from '@nestjs/common';

import { CALL_CENTER_MESSAGES } from '../../domain/constant';
import {
  callLeadEndpoint,
  callRecordingEndpoint,
  callResultEndpoint,
  callStatsEndpoint,
  dialEndpoint,
  getCallEndpoint,
  listCallsEndpoint,
  liveCallsEndpoint,
  transferCallEndpoint,
} from '../../use-case/config';
import {
  CallLeadResponseDto,
  CallListQueryRequestDto,
  CallRecordingResponseDto,
  CallResponseDto,
  CallResultRequestDto,
  CallStatsQueryRequestDto,
  CallStatsResponseDto,
  DialRequestDto,
  TransferCallRequestDto,
} from '../../use-case/dto';
import { CallResultService, CallService } from '../../use-case/service';
import { CallStaff } from '../decorator';

@Controller('calls')
@AccessArea(AccessSection.CALLS)
@CallStaff()
export class CallController {
  constructor(
    private readonly calls: CallService,
    private readonly results: CallResultService
  ) {}

  @Get()
  @ApiEndpoint(listCallsEndpoint())
  async list(
    @Query() query: CallListQueryRequestDto
  ): Promise<UnifiedPaginatedResponse<CallResponseDto>> {
    const page = await this.calls.list(query);
    return PaginatedResponseFactory.createPaginatedResponse({
      ...page,
      data: page.items,
      message: CALL_CENTER_MESSAGES.CALLS_LOADED,
    });
  }

  @Get('live')
  @ApiEndpoint(liveCallsEndpoint())
  async live(): Promise<UnifiedGetResponse<CallResponseDto[]>> {
    return GetResponseFactory.createGetResponse({
      data: await this.calls.live(),
      message: CALL_CENTER_MESSAGES.CALLS_LOADED,
    });
  }

  @Get('stats')
  @Roles(RoleType.OWNER, RoleType.MANAGER)
  @ApiEndpoint(callStatsEndpoint())
  async stats(
    @Query() query: CallStatsQueryRequestDto
  ): Promise<UnifiedGetResponse<CallStatsResponseDto[]>> {
    return GetResponseFactory.createGetResponse({
      data: await this.calls.stats(query),
      message: CALL_CENTER_MESSAGES.STATS_LOADED,
    });
  }

  @Post('dial')
  @ApiEndpoint(dialEndpoint())
  async dial(
    @Body() body: DialRequestDto
  ): Promise<UnifiedGetResponse<CallResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.calls.dial(body),
      message: CALL_CENTER_MESSAGES.DIAL_SENT,
    });
  }

  @Get(':id')
  @ApiEndpoint(getCallEndpoint())
  async findOne(
    @IdParam() id: string
  ): Promise<UnifiedGetResponse<CallResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.calls.findOne(id),
      message: CALL_CENTER_MESSAGES.CALL_LOADED,
    });
  }

  @Put(':id/result')
  @ApiEndpoint(callResultEndpoint())
  async result(
    @IdParam() id: string,
    @Body() body: CallResultRequestDto
  ): Promise<UnifiedGetResponse<CallResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.results.saveResult(id, body),
      message: CALL_CENTER_MESSAGES.RESULT_SAVED,
    });
  }

  @Post(':id/transfer')
  @ApiEndpoint(transferCallEndpoint())
  async transfer(
    @IdParam() id: string,
    @Body() body: TransferCallRequestDto
  ): Promise<UnifiedGetResponse<CallResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.results.transfer(id, body),
      message: CALL_CENTER_MESSAGES.TRANSFERRED,
    });
  }

  @Post(':id/lead')
  @ApiEndpoint(callLeadEndpoint())
  async lead(
    @IdParam() id: string
  ): Promise<UnifiedGetResponse<CallLeadResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.calls.createLead(id),
      message: CALL_CENTER_MESSAGES.LEAD_CREATED,
    });
  }

  @Get(':id/recording')
  @ApiEndpoint(callRecordingEndpoint())
  async recording(
    @IdParam() id: string
  ): Promise<UnifiedGetResponse<CallRecordingResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.calls.recording(id),
      message: CALL_CENTER_MESSAGES.CALL_LOADED,
    });
  }
}
