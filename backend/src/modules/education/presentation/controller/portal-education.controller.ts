import { Public } from '@modules/base/auth/presentation/decorator';
import { IdParam } from '@modules/base/core/presentation/decorator';
import { UnifiedGetResponse } from '@modules/base/response/domain/interface';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';
import { PortalAuthGuard } from '@modules/portal/presentation/guard';

import { Body, Controller, Get, Post, Put, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { EDUCATION_MESSAGES as MSG } from '../../domain/constant';
import {
  portalMarkPlanEndpoint,
  portalPlansEndpoint,
  portalProgressEndpoint,
  portalReportsEndpoint,
  portalRequestChangeEndpoint,
  portalRequestsEndpoint,
  portalSaveReportEndpoint,
  portalServicesEndpoint,
  portalStudentsEndpoint,
} from '../../use-case/config';
import {
  ChangeRequestResponseDto,
  DailyReportResponseDto,
  PortalChangeRequestDto,
  PortalPlanResponseDto,
  PortalServiceResponseDto,
  PortalStudentResponseDto,
  ProgressReportResponseDto,
  SaveDailyReportRequestDto,
} from '../../use-case/dto';
import {
  PortalEducationService,
  PortalStudyService,
} from '../../use-case/service';

import { ok } from './education-response.util';

type One<T> = Promise<UnifiedGetResponse<T>>;

/** The student's and parents' side; nothing here trusts a staff session. */
@ApiTags('Portal education')
@Controller('portal/education')
@Public()
@UseGuards(PortalAuthGuard)
export class PortalEducationController {
  constructor(
    private readonly portal: PortalEducationService,
    private readonly study: PortalStudyService
  ) {}

  @Get('students')
  @ApiEndpoint(portalStudentsEndpoint())
  async students(): One<PortalStudentResponseDto[]> {
    return ok(await this.portal.students(), MSG.PORTAL_STUDENTS_LOADED);
  }

  @Get('students/:id/plans')
  @ApiEndpoint(portalPlansEndpoint())
  async plans(@IdParam() id: string): One<PortalPlanResponseDto[]> {
    return ok(await this.study.plans(id), MSG.PLANS_LOADED);
  }

  @Post('plans/:id/seen')
  @ApiEndpoint(portalMarkPlanEndpoint())
  async seen(@IdParam() id: string): One<PortalPlanResponseDto> {
    return ok(await this.study.markPlan(id, false), MSG.PLAN_SEEN);
  }

  @Post('plans/:id/acknowledge')
  @ApiEndpoint(portalMarkPlanEndpoint())
  async acknowledge(@IdParam() id: string): One<PortalPlanResponseDto> {
    return ok(await this.study.markPlan(id, true), MSG.PLAN_ACKNOWLEDGED);
  }

  @Get('students/:id/reports')
  @ApiEndpoint(portalReportsEndpoint())
  async reports(@IdParam() id: string): One<DailyReportResponseDto[]> {
    return ok(await this.study.reportsOf(id), MSG.REPORTS_LOADED);
  }

  @Put('reports')
  @ApiEndpoint(portalSaveReportEndpoint())
  async saveReport(
    @Body() body: SaveDailyReportRequestDto
  ): One<DailyReportResponseDto> {
    return ok(await this.study.saveReport(body), MSG.REPORT_SAVED);
  }

  @Get('requests')
  @ApiEndpoint(portalRequestsEndpoint())
  async requests(): One<ChangeRequestResponseDto[]> {
    return ok(await this.study.myRequests(), MSG.REQUESTS_LOADED);
  }

  @Post('requests')
  @ApiEndpoint(portalRequestChangeEndpoint())
  async requestChange(
    @Body() body: PortalChangeRequestDto
  ): One<ChangeRequestResponseDto> {
    return ok(await this.study.requestChange(body), MSG.REQUEST_SAVED);
  }

  @Get('students/:id/progress')
  @ApiEndpoint(portalProgressEndpoint())
  async progress(@IdParam() id: string): One<ProgressReportResponseDto[]> {
    return ok(await this.study.progress(id), MSG.PROGRESS_LOADED);
  }

  @Get('students/:id/services')
  @ApiEndpoint(portalServicesEndpoint())
  async services(@IdParam() id: string): One<PortalServiceResponseDto[]> {
    return ok(await this.study.services(id), MSG.SERVICES_LOADED);
  }
}
