import { RoleType, AccessSection } from '@modules/base/auth/domain/enum';
import { Roles, AccessArea } from '@modules/base/auth/presentation/decorator';
import { UnifiedGetResponse } from '@modules/base/response/domain/interface';
import { GetResponseFactory } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { REPORT_MESSAGES } from '../../domain/constant';
import { callReportEndpoint, salesReportEndpoint } from '../../use-case/config';
import {
  CallReportQueryRequestDto,
  CallReportResponseDto,
  ReportRangeQueryRequestDto,
  SalesReportResponseDto,
} from '../../use-case/dto';
import { ReportService } from '../../use-case/service';

@ApiTags('Reports')
@Controller('reports')
@AccessArea(AccessSection.REPORTS)
@Roles(RoleType.OWNER, RoleType.MANAGER)
export class ReportController {
  constructor(private readonly reports: ReportService) {}

  @Get('sales')
  @ApiEndpoint(salesReportEndpoint())
  async sales(
    @Query() query: ReportRangeQueryRequestDto
  ): Promise<UnifiedGetResponse<SalesReportResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.reports.sales(query),
      message: REPORT_MESSAGES.SALES_LOADED,
    });
  }

  @Get('calls')
  @Roles(RoleType.OWNER, RoleType.MANAGER, RoleType.AGENT)
  @ApiEndpoint(callReportEndpoint())
  async calls(
    @Query() query: CallReportQueryRequestDto
  ): Promise<UnifiedGetResponse<CallReportResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.reports.calls(query),
      message: REPORT_MESSAGES.CALLS_LOADED,
    });
  }
}
