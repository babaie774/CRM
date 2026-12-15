import { TENANT_WIDE_ROLES } from '@modules/base/auth/domain/constant';
import { Roles } from '@modules/base/auth/presentation/decorator';
import { IdParam } from '@modules/base/core/presentation/decorator';
import { ok, One } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { REPORT_BUILDER_MESSAGES as M } from '../../domain/constant';
import {
  createMetricEndpoint,
  createReportEndpoint,
  listMetricsEndpoint,
  listReportsEndpoint,
  metricValueEndpoint,
  previewReportEndpoint,
  removeMetricEndpoint,
  removeReportEndpoint,
  reportEndpoint,
  reportSourcesEndpoint,
  runReportEndpoint,
  updateMetricEndpoint,
  updateReportEndpoint,
} from '../../use-case/config';
import {
  MetricResponseDto,
  MetricValueQueryRequestDto,
  MetricValueResponseDto,
  ReportResponseDto,
  ReportRunResponseDto,
  ReportShapeRequestDto,
  ReportSourceResponseDto,
  SaveMetricRequestDto,
  SaveReportRequestDto,
} from '../../use-case/dto';
import { ReportBuilderService } from '../../use-case/service';

@ApiTags('Report builder')
@Controller('report-builder')
@Roles(...TENANT_WIDE_ROLES)
export class ReportBuilderController {
  constructor(private readonly builder: ReportBuilderService) {}

  @Get('sources')
  @ApiEndpoint(reportSourcesEndpoint())
  sources(): One<ReportSourceResponseDto[]> {
    return Promise.resolve(ok(this.builder.sources(), M.SOURCES_LOADED));
  }

  @Get('reports')
  @ApiEndpoint(listReportsEndpoint())
  async reports(): One<ReportResponseDto[]> {
    const rows = await this.builder.findReports();
    return ok(
      rows.map(row => ReportResponseDto.fromEntity(row)),
      M.LIST_LOADED
    );
  }

  @Post('reports')
  @ApiEndpoint(createReportEndpoint())
  async createReport(
    @Body() body: SaveReportRequestDto
  ): One<ReportResponseDto> {
    const row = await this.builder.createReport(body);
    return ok(ReportResponseDto.fromEntity(row), M.CREATED, true);
  }

  @Post('preview')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(previewReportEndpoint())
  async preview(
    @Body() body: ReportShapeRequestDto
  ): One<ReportRunResponseDto> {
    return ok(await this.builder.preview(body), M.RUN_DONE);
  }

  @Get('reports/:id')
  @ApiEndpoint(reportEndpoint())
  async report(@IdParam() id: string): One<ReportResponseDto> {
    const row = await this.builder.findReport(id);
    return ok(ReportResponseDto.fromEntity(row), M.LOADED);
  }

  @Put('reports/:id')
  @ApiEndpoint(updateReportEndpoint())
  async updateReport(
    @IdParam() id: string,
    @Body() body: SaveReportRequestDto
  ): One<ReportResponseDto> {
    const row = await this.builder.updateReport(id, body);
    return ok(ReportResponseDto.fromEntity(row), M.UPDATED);
  }

  @Delete('reports/:id')
  @ApiEndpoint(removeReportEndpoint())
  async removeReport(@IdParam() id: string): One<null> {
    await this.builder.removeReport(id);
    return ok(null, M.DELETED);
  }

  @Get('reports/:id/run')
  @ApiEndpoint(runReportEndpoint())
  async run(@IdParam() id: string): One<ReportRunResponseDto> {
    return ok(await this.builder.runReport(id), M.RUN_DONE);
  }

  @Get('metrics')
  @ApiEndpoint(listMetricsEndpoint())
  async metrics(): One<MetricResponseDto[]> {
    const rows = await this.builder.findMetrics();
    return ok(
      rows.map(row => MetricResponseDto.fromEntity(row)),
      M.METRICS_LOADED
    );
  }

  @Post('metrics')
  @ApiEndpoint(createMetricEndpoint())
  async createMetric(
    @Body() body: SaveMetricRequestDto
  ): One<MetricResponseDto> {
    const row = await this.builder.createMetric(body);
    return ok(MetricResponseDto.fromEntity(row), M.METRIC_CREATED, true);
  }

  @Put('metrics/:id')
  @ApiEndpoint(updateMetricEndpoint())
  async updateMetric(
    @IdParam() id: string,
    @Body() body: SaveMetricRequestDto
  ): One<MetricResponseDto> {
    const row = await this.builder.updateMetric(id, body);
    return ok(MetricResponseDto.fromEntity(row), M.METRIC_UPDATED);
  }

  @Delete('metrics/:id')
  @ApiEndpoint(removeMetricEndpoint())
  async removeMetric(@IdParam() id: string): One<null> {
    await this.builder.removeMetric(id);
    return ok(null, M.METRIC_DELETED);
  }

  @Get('metrics/:id/value')
  @ApiEndpoint(metricValueEndpoint())
  async metricValue(
    @IdParam() id: string,
    @Query() query: MetricValueQueryRequestDto
  ): One<MetricValueResponseDto> {
    return ok(
      { value: await this.builder.metricValue(id, query) },
      M.METRIC_VALUE
    );
  }
}
