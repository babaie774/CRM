import { IdParam } from '@modules/base/core/presentation/decorator';
import {
  UnifiedGetResponse,
  UnifiedPaginatedResponse,
} from '@modules/base/response/domain/interface';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import { Body, Controller, Get, Post, Put, Query } from '@nestjs/common';

import { EDUCATION_MESSAGES as MSG } from '../../domain/constant';
import {
  answerRequestEndpoint,
  createPlanEndpoint,
  getPlanEndpoint,
  listPlansEndpoint,
  listRequestsEndpoint,
  newPlanVersionEndpoint,
  publishPlanEndpoint,
  reviewPlanEndpoint,
  submitPlanEndpoint,
  updatePlanEndpoint,
} from '../../use-case/config';
import {
  AnswerChangeRequestDto,
  ChangeRequestResponseDto,
  CreatePlanRequestDto,
  PlanContentRequestDto,
  PlanListQueryRequestDto,
  PublishPlanRequestDto,
  RequestListQueryRequestDto,
  ReviewPlanRequestDto,
  StudyPlanResponseDto,
} from '../../use-case/dto';
import { StudyPlanService } from '../../use-case/service';
import { EducationManagers, EducationStaff } from '../decorator';

import { ok, okPage } from './education-response.util';

type PlanResponse = UnifiedGetResponse<StudyPlanResponseDto>;

@Controller('education')
@EducationStaff()
export class StudyPlanController {
  constructor(private readonly plans: StudyPlanService) {}

  @Get('plans')
  @ApiEndpoint(listPlansEndpoint())
  async list(
    @Query() query: PlanListQueryRequestDto
  ): Promise<UnifiedPaginatedResponse<StudyPlanResponseDto>> {
    return okPage(await this.plans.list(query), MSG.PLANS_LOADED);
  }

  @Post('plans')
  @ApiEndpoint(createPlanEndpoint())
  async create(@Body() body: CreatePlanRequestDto): Promise<PlanResponse> {
    return ok(await this.plans.create(body), MSG.PLAN_SAVED);
  }

  @Get('plans/:id')
  @ApiEndpoint(getPlanEndpoint())
  async get(@IdParam() id: string): Promise<PlanResponse> {
    return ok(await this.plans.get(id), MSG.PLAN_LOADED);
  }

  @Put('plans/:id')
  @ApiEndpoint(updatePlanEndpoint())
  async update(
    @IdParam() id: string,
    @Body() body: PlanContentRequestDto
  ): Promise<PlanResponse> {
    return ok(await this.plans.update(id, body), MSG.PLAN_SAVED);
  }

  @Post('plans/:id/submit')
  @ApiEndpoint(submitPlanEndpoint())
  async submit(
    @IdParam() id: string,
    @Body() body: PublishPlanRequestDto
  ): Promise<PlanResponse> {
    return ok(await this.plans.submit(id, body), MSG.PLAN_SENT_TO_REVIEW);
  }

  @Post('plans/:id/review')
  @EducationManagers()
  @ApiEndpoint(reviewPlanEndpoint())
  async review(
    @IdParam() id: string,
    @Body() body: ReviewPlanRequestDto
  ): Promise<PlanResponse> {
    const plan = await this.plans.review(id, body);
    return ok(plan, body.isApproved ? MSG.PLAN_PUBLISHED : MSG.PLAN_RETURNED);
  }

  @Post('plans/:id/publish')
  @ApiEndpoint(publishPlanEndpoint())
  async publish(
    @IdParam() id: string,
    @Body() body: PublishPlanRequestDto
  ): Promise<PlanResponse> {
    return ok(await this.plans.publish(id, body), MSG.PLAN_PUBLISHED);
  }

  @Post('plans/:id/new-version')
  @ApiEndpoint(newPlanVersionEndpoint())
  async newVersion(@IdParam() id: string): Promise<PlanResponse> {
    return ok(await this.plans.newVersion(id), MSG.PLAN_VERSIONED);
  }

  @Get('plan-requests')
  @ApiEndpoint(listRequestsEndpoint())
  async requests(
    @Query() query: RequestListQueryRequestDto
  ): Promise<UnifiedGetResponse<ChangeRequestResponseDto[]>> {
    return ok(await this.plans.requests(query), MSG.REQUESTS_LOADED);
  }

  @Post('plan-requests/:id/answer')
  @ApiEndpoint(answerRequestEndpoint())
  async answer(
    @IdParam() id: string,
    @Body() body: AnswerChangeRequestDto
  ): Promise<UnifiedGetResponse<ChangeRequestResponseDto>> {
    return ok(await this.plans.answer(id, body), MSG.REQUEST_ANSWERED);
  }
}
