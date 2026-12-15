import { UnifiedGetResponse } from '@modules/base/response/domain/interface';
import { GetResponseFactory } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import { Controller, Get, Query } from '@nestjs/common';

import { SALES_INSIGHT_MESSAGES } from '../../domain/constant';
import {
  conversionTimeEndpoint,
  expertsEndpoint,
  forecastEndpoint,
  funnelEndpoint,
  lostReasonsEndpoint,
  sourcesEndpoint,
  stagesEndpoint,
} from '../../use-case/config';
import {
  ConversionTimeResponseDto,
  ExpertInsightResponseDto,
  ForecastBucketResponseDto,
  ForecastQueryRequestDto,
  FunnelResponseDto,
  InsightRangeQueryRequestDto,
  LostReasonsInsightResponseDto,
  SourcesResponseDto,
  StageInsightQueryRequestDto,
  StageInsightResponseDto,
} from '../../use-case/dto';
import { SalesInsightService } from '../../use-case/service';
import { InsightManagers } from '../decorator';

const respond = async <T>(
  data: Promise<T>,
  message: string
): Promise<UnifiedGetResponse<T>> =>
  GetResponseFactory.createGetResponse({ data: await data, message });

@Controller('sales-insights')
@InsightManagers()
export class SalesInsightController {
  constructor(private readonly insights: SalesInsightService) {}

  @Get('funnel')
  @ApiEndpoint(funnelEndpoint())
  funnel(
    @Query() query: InsightRangeQueryRequestDto
  ): Promise<UnifiedGetResponse<FunnelResponseDto>> {
    return respond(
      this.insights.funnel(query),
      SALES_INSIGHT_MESSAGES.FUNNEL_LOADED
    );
  }

  @Get('sources')
  @ApiEndpoint(sourcesEndpoint())
  sources(
    @Query() query: InsightRangeQueryRequestDto
  ): Promise<UnifiedGetResponse<SourcesResponseDto>> {
    return respond(
      this.insights.sources(query),
      SALES_INSIGHT_MESSAGES.SOURCES_LOADED
    );
  }

  @Get('experts')
  @ApiEndpoint(expertsEndpoint())
  experts(
    @Query() query: InsightRangeQueryRequestDto
  ): Promise<UnifiedGetResponse<ExpertInsightResponseDto[]>> {
    return respond(
      this.insights.experts(query),
      SALES_INSIGHT_MESSAGES.EXPERTS_LOADED
    );
  }

  @Get('lost-reasons')
  @ApiEndpoint(lostReasonsEndpoint())
  lostReasons(
    @Query() query: InsightRangeQueryRequestDto
  ): Promise<UnifiedGetResponse<LostReasonsInsightResponseDto>> {
    return respond(
      this.insights.lostReasons(query),
      SALES_INSIGHT_MESSAGES.LOST_REASONS_LOADED
    );
  }

  @Get('stages')
  @ApiEndpoint(stagesEndpoint())
  stages(
    @Query() query: StageInsightQueryRequestDto
  ): Promise<UnifiedGetResponse<StageInsightResponseDto[]>> {
    return respond(
      this.insights.stages(query),
      SALES_INSIGHT_MESSAGES.STAGES_LOADED
    );
  }

  @Get('conversion-time')
  @ApiEndpoint(conversionTimeEndpoint())
  conversionTime(
    @Query() query: InsightRangeQueryRequestDto
  ): Promise<UnifiedGetResponse<ConversionTimeResponseDto>> {
    return respond(
      this.insights.conversionTime(query),
      SALES_INSIGHT_MESSAGES.CONVERSION_TIME_LOADED
    );
  }

  @Get('forecast')
  @ApiEndpoint(forecastEndpoint())
  forecast(
    @Query() query: ForecastQueryRequestDto
  ): Promise<UnifiedGetResponse<ForecastBucketResponseDto[]>> {
    return respond(
      this.insights.forecast(query.pipelineId),
      SALES_INSIGHT_MESSAGES.FORECAST_LOADED
    );
  }
}
