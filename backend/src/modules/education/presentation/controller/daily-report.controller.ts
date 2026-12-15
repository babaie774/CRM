import { IdParam } from '@modules/base/core/presentation/decorator';
import {
  UnifiedGetResponse,
  UnifiedPaginatedResponse,
} from '@modules/base/response/domain/interface';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import { Body, Controller, Get, Post, Query } from '@nestjs/common';

import { EDUCATION_MESSAGES as MSG } from '../../domain/constant';
import {
  listReportsEndpoint,
  reportFeedbackEndpoint,
  saveStaffReportEndpoint,
} from '../../use-case/config';
import {
  DailyReportResponseDto,
  FeedbackRequestDto,
  ReportListQueryRequestDto,
  StaffDailyReportRequestDto,
} from '../../use-case/dto';
import { DailyReportService } from '../../use-case/service';
import { EducationStaff } from '../decorator';

import { ok, okPage } from './education-response.util';

@Controller('education/daily-reports')
@EducationStaff()
export class DailyReportController {
  constructor(private readonly reports: DailyReportService) {}

  @Get()
  @ApiEndpoint(listReportsEndpoint())
  async list(
    @Query() query: ReportListQueryRequestDto
  ): Promise<UnifiedPaginatedResponse<DailyReportResponseDto>> {
    return okPage(await this.reports.list(query), MSG.REPORTS_LOADED);
  }

  @Post()
  @ApiEndpoint(saveStaffReportEndpoint())
  async save(
    @Body() body: StaffDailyReportRequestDto
  ): Promise<UnifiedGetResponse<DailyReportResponseDto>> {
    return ok(await this.reports.saveByStaff(body), MSG.REPORT_SAVED);
  }

  @Post(':id/feedback')
  @ApiEndpoint(reportFeedbackEndpoint())
  async feedback(
    @IdParam() id: string,
    @Body() body: FeedbackRequestDto
  ): Promise<UnifiedGetResponse<DailyReportResponseDto>> {
    return ok(await this.reports.feedback(id, body), MSG.FEEDBACK_SAVED);
  }
}
