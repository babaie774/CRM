import { IdParam } from '@modules/base/core/presentation/decorator';
import { UnifiedGetResponse } from '@modules/base/response/domain/interface';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import { Body, Controller, Get, Post, Put, Query } from '@nestjs/common';

import { EDUCATION_MESSAGES as MSG } from '../../domain/constant';
import {
  addServiceEndpoint,
  caseUsageEndpoint,
  commitmentsEndpoint,
  dashboardEndpoint,
  listGoalsEndpoint,
  listServicesEndpoint,
  saveGoalEndpoint,
} from '../../use-case/config';
import {
  AddServiceRequestDto,
  CaseGoalResponseDto,
  CaseServiceResponseDto,
  CommitmentRowResponseDto,
  CommitmentsQueryRequestDto,
  DashboardRowResponseDto,
  SaveGoalRequestDto,
  UsageRowResponseDto,
} from '../../use-case/dto';
import {
  CaseUsageService,
  EducationDashboardService,
} from '../../use-case/service';
import { EducationStaff } from '../decorator';

import { ok } from './education-response.util';

/** Services, quotas and goals of a file, and the team's boards. */
@Controller('education')
@EducationStaff()
export class CaseWorkController {
  constructor(
    private readonly usage: CaseUsageService,
    private readonly dashboard: EducationDashboardService
  ) {}

  @Get('dashboard')
  @ApiEndpoint(dashboardEndpoint())
  async board(): Promise<UnifiedGetResponse<DashboardRowResponseDto[]>> {
    return ok(await this.dashboard.board(), MSG.DASHBOARD_LOADED);
  }

  @Get('commitments')
  @ApiEndpoint(commitmentsEndpoint())
  async commitments(
    @Query() query: CommitmentsQueryRequestDto
  ): Promise<UnifiedGetResponse<CommitmentRowResponseDto[]>> {
    return ok(await this.usage.commitments(query), MSG.COMMITMENTS_LOADED);
  }

  @Get('cases/:id/services')
  @ApiEndpoint(listServicesEndpoint())
  async services(
    @IdParam() id: string
  ): Promise<UnifiedGetResponse<CaseServiceResponseDto[]>> {
    return ok(await this.usage.services(id), MSG.SERVICES_LOADED);
  }

  @Post('cases/:id/services')
  @ApiEndpoint(addServiceEndpoint())
  async addService(
    @IdParam() id: string,
    @Body() body: AddServiceRequestDto
  ): Promise<UnifiedGetResponse<CaseServiceResponseDto>> {
    return ok(await this.usage.addService(id, body), MSG.SERVICE_SAVED);
  }

  @Get('cases/:id/usage')
  @ApiEndpoint(caseUsageEndpoint())
  async caseUsage(
    @IdParam() id: string
  ): Promise<UnifiedGetResponse<UsageRowResponseDto[]>> {
    return ok(await this.usage.usage(id), MSG.SERVICES_LOADED);
  }

  @Get('cases/:id/goals')
  @ApiEndpoint(listGoalsEndpoint())
  async goals(
    @IdParam() id: string
  ): Promise<UnifiedGetResponse<CaseGoalResponseDto[]>> {
    return ok(await this.usage.goals(id), MSG.GOALS_LOADED);
  }

  @Post('cases/:id/goals')
  @ApiEndpoint(saveGoalEndpoint())
  async addGoal(
    @IdParam() id: string,
    @Body() body: SaveGoalRequestDto
  ): Promise<UnifiedGetResponse<CaseGoalResponseDto>> {
    return ok(await this.usage.saveGoal(id, body), MSG.GOAL_SAVED);
  }

  @Put('cases/:id/goals/:goalId')
  @ApiEndpoint(saveGoalEndpoint())
  async updateGoal(
    @IdParam() id: string,
    @IdParam('goalId') goalId: string,
    @Body() body: SaveGoalRequestDto
  ): Promise<UnifiedGetResponse<CaseGoalResponseDto>> {
    return ok(await this.usage.saveGoal(id, body, goalId), MSG.GOAL_SAVED);
  }
}
