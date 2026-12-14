import { IdParam } from '@modules/base/core/presentation/decorator';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import { Body, Controller, Get, Post, Put } from '@nestjs/common';

import { AI_MESSAGES as M } from '../../domain/constant';
import {
  askReportEndpoint,
  dealRiskEndpoint,
  draftMessageEndpoint,
  getInsightEndpoint,
  insightTaskEndpoint,
  leadPriorityEndpoint,
  reviewInsightEndpoint,
} from '../../use-case/config';
import {
  AiInsightResponseDto,
  DraftRequestDto,
  ReportQuestionRequestDto,
  ReviewInsightRequestDto,
  ScoredItemResponseDto,
  TaskMadeResponseDto,
} from '../../use-case/dto';
import {
  AiFollowUpService,
  AiInsightService,
  AiScoreService,
  AiWritingService,
} from '../../use-case/service';
import { AiManagers, AiStaff } from '../decorator';

import { ok, Reply } from './ai-response.util';

@Controller('ai')
@AiStaff()
export class AiInsightController {
  constructor(
    private readonly insights: AiInsightService,
    private readonly writing: AiWritingService,
    private readonly followUps: AiFollowUpService,
    private readonly scores: AiScoreService
  ) {}

  @Get('lead-priority')
  @ApiEndpoint(leadPriorityEndpoint())
  async leadPriority(): Reply<ScoredItemResponseDto[]> {
    return ok(await this.scores.leadPriority(), M.PRIORITY_LOADED);
  }

  @Get('deal-risk')
  @ApiEndpoint(dealRiskEndpoint())
  async dealRisk(): Reply<ScoredItemResponseDto[]> {
    return ok(await this.scores.dealRisk(), M.RISK_LOADED);
  }

  @Post('drafts')
  @ApiEndpoint(draftMessageEndpoint())
  async draft(@Body() body: DraftRequestDto): Reply<AiInsightResponseDto> {
    return ok(await this.writing.draft(body), M.DRAFT_DONE);
  }

  @Post('questions')
  @AiManagers()
  @ApiEndpoint(askReportEndpoint())
  async ask(
    @Body() body: ReportQuestionRequestDto
  ): Reply<AiInsightResponseDto> {
    return ok(await this.writing.ask(body), M.ANSWER_DONE);
  }

  @Get('insights/:id')
  @ApiEndpoint(getInsightEndpoint())
  async get(@IdParam() id: string): Reply<AiInsightResponseDto> {
    const row = await this.insights.get(id);
    return ok(await this.insights.toResponse(row), M.INSIGHT_LOADED);
  }

  @Put('insights/:id/review')
  @ApiEndpoint(reviewInsightEndpoint())
  async review(
    @IdParam() id: string,
    @Body() body: ReviewInsightRequestDto
  ): Reply<AiInsightResponseDto> {
    return ok(await this.insights.review(id, body), M.REVIEWED);
  }

  @Post('insights/:id/task')
  @ApiEndpoint(insightTaskEndpoint())
  async task(@IdParam() id: string): Reply<TaskMadeResponseDto> {
    return ok(await this.followUps.makeTask(id), M.TASK_MADE);
  }
}
