import { IdParam } from '@modules/base/core/presentation/decorator';
import { UnifiedPaginatedResponse } from '@modules/base/response/domain/interface';
import { PaginatedResponseFactory } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import { Controller, Get, Post, Query } from '@nestjs/common';

import { AI_MESSAGES as M } from '../../domain/constant';
import {
  callInsightsEndpoint,
  reviewCallEndpoint,
  searchTranscriptsEndpoint,
  summarizeCallEndpoint,
  transcribeCallEndpoint,
} from '../../use-case/config';
import {
  AiInsightResponseDto,
  TranscriptQueryRequestDto,
} from '../../use-case/dto';
import { AiCallService, AiInsightService } from '../../use-case/service';
import { AiStaff } from '../decorator';

import { ok, Reply } from './ai-response.util';

@Controller('ai/calls')
@AiStaff()
export class AiCallController {
  constructor(
    private readonly calls: AiCallService,
    private readonly insights: AiInsightService
  ) {}

  @Get('transcripts')
  @ApiEndpoint(searchTranscriptsEndpoint())
  async transcripts(
    @Query() query: TranscriptQueryRequestDto
  ): Promise<UnifiedPaginatedResponse<AiInsightResponseDto>> {
    const page = await this.insights.search(query.search, query);
    return PaginatedResponseFactory.createPaginatedResponse({
      ...page,
      data: page.items,
      message: M.TRANSCRIPTS_LOADED,
    });
  }

  @Get(':id')
  @ApiEndpoint(callInsightsEndpoint())
  async list(@IdParam() id: string): Reply<AiInsightResponseDto[]> {
    return ok(await this.calls.list(id), M.INSIGHTS_LOADED);
  }

  @Post(':id/transcript')
  @ApiEndpoint(transcribeCallEndpoint())
  async transcribe(@IdParam() id: string): Reply<AiInsightResponseDto> {
    return ok(await this.calls.transcribe(id), M.TRANSCRIPT_DONE);
  }

  @Post(':id/summary')
  @ApiEndpoint(summarizeCallEndpoint())
  async summarize(@IdParam() id: string): Reply<AiInsightResponseDto> {
    return ok(await this.calls.summarize(id), M.SUMMARY_DONE);
  }

  @Post(':id/quality')
  @ApiEndpoint(reviewCallEndpoint())
  async quality(@IdParam() id: string): Reply<AiInsightResponseDto> {
    return ok(await this.calls.review(id), M.QUALITY_DONE);
  }
}
