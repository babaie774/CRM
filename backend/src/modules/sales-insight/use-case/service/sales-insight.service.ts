import { Period, periodDays, toPeriod } from '@modules/base/core/domain/util';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import {
  USER_DIRECTORY_PORT,
  UserDirectoryPort,
} from '@modules/identity/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  INSIGHT_MAX_RANGE_DAYS,
  SALES_INSIGHT_MESSAGES,
  SECONDS_IN_DAY,
} from '../../domain/constant';
import {
  ExpertDealRow,
  ExpertLeadRow,
  SALES_INSIGHT_REPOSITORY_TOKEN,
  SalesInsightRepositoryPort,
} from '../../domain/interface';
import {
  ConversionTimeResponseDto,
  ExpertInsightResponseDto,
  ForecastBucketResponseDto,
  FunnelResponseDto,
  InsightRangeQueryRequestDto,
  LostReasonsInsightResponseDto,
  SourcesResponseDto,
  StageInsightQueryRequestDto,
  StageInsightResponseDto,
} from '../dto';

const SECONDS_IN_MINUTE = 60;
const NO_DEALS: Omit<ExpertDealRow, 'userId'> = {
  won: 0,
  wonAmount: 0,
  open: 0,
  calls: 0,
};

const NO_LEADS: Omit<ExpertLeadRow, 'userId'> = {
  leads: 0,
  valid: 0,
  converted: 0,
  responded: 0,
  onTime: 0,
  lost: 0,
  medianResponseSeconds: null,
};

const roundOrNull = (value: number | null, divisor: number): number | null =>
  value === null ? null : Math.round((value / divisor) * 10) / 10;

/** Marketing reports (13.02–13.12) for owners and managers. */
@Injectable()
export class SalesInsightService {
  constructor(
    @Inject(SALES_INSIGHT_REPOSITORY_TOKEN)
    private readonly insights: SalesInsightRepositoryPort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort
  ) {}

  async funnel(query: InsightRangeQueryRequestDto): Promise<FunnelResponseDto> {
    const period = this.toPeriod(query);
    const [leads, deals] = await Promise.all([
      this.insights.leadFunnel(period),
      this.insights.dealFunnel(period),
    ]);
    return { leads, deals };
  }

  async sources(
    query: InsightRangeQueryRequestDto
  ): Promise<SourcesResponseDto> {
    const period = this.toPeriod(query);
    const [sources, campaigns] = await Promise.all([
      this.insights.sources(period),
      this.insights.campaigns(period),
    ]);
    return { sources, campaigns };
  }

  /** Lead handling and deal results per expert (13.04, 13.05). */
  async experts(
    query: InsightRangeQueryRequestDto
  ): Promise<ExpertInsightResponseDto[]> {
    const period = this.toPeriod(query);
    const [leads, deals] = await Promise.all([
      this.insights.expertLeads(period),
      this.insights.expertDeals(period),
    ]);
    const dealsByUser = new Map(deals.map(row => [row.userId, row]));
    const userIds = Array.from(
      new Set([...leads.map(row => row.userId), ...dealsByUser.keys()])
    );
    const names = await this.users.findNames(userIds);
    const leadsByUser = new Map(leads.map(row => [row.userId, row]));
    return userIds.map(userId => {
      const { medianResponseSeconds, ...lead } = leadsByUser.get(userId) ?? {
        userId,
        ...NO_LEADS,
      };
      const deal = dealsByUser.get(userId) ?? { userId, ...NO_DEALS };
      return {
        ...lead,
        userId,
        userName: names.get(userId) ?? null,
        medianResponseMinutes: roundOrNull(
          medianResponseSeconds,
          SECONDS_IN_MINUTE
        ),
        won: deal.won,
        wonAmount: deal.wonAmount,
        openDeals: deal.open,
        calls: deal.calls,
      };
    });
  }

  async lostReasons(
    query: InsightRangeQueryRequestDto
  ): Promise<LostReasonsInsightResponseDto> {
    const period = this.toPeriod(query);
    const [leads, deals] = await Promise.all([
      this.insights.leadLostReasons(period),
      this.insights.dealLostReasons(period),
    ]);
    return { leads, deals };
  }

  /** Stage conversion and time spent per stage (13.08, 13.10, 13.11). */
  async stages(
    query: StageInsightQueryRequestDto
  ): Promise<StageInsightResponseDto[]> {
    const period = this.toPeriod(query);
    if (!(await this.insights.pipelineExists(query.pipelineId))) {
      throw AppException.notFound(SALES_INSIGHT_MESSAGES.PIPELINE_NOT_FOUND);
    }
    const rows = await this.insights.stages(query.pipelineId, period);
    return rows.map(row => ({
      stageId: row.stageId,
      name: row.name,
      entered: row.entered,
      advanced: row.advanced,
      lost: row.lost,
      avgDaysInStage: roundOrNull(row.avgSecondsInStage, SECONDS_IN_DAY),
      openNow: row.openNow,
      staleNow: row.staleNow,
      openValue: row.openValue,
    }));
  }

  async conversionTime(
    query: InsightRangeQueryRequestDto
  ): Promise<ConversionTimeResponseDto> {
    const period = this.toPeriod(query);
    const [leads, deals] = await Promise.all([
      this.insights.leadConversionTime(period),
      this.insights.dealConversionTime(period),
    ]);
    const round = (value: number | null) => roundOrNull(value, 1);
    return {
      leads: {
        ...leads,
        avgDays: round(leads.avgDays),
        medianDays: round(leads.medianDays),
      },
      deals: {
        ...deals,
        avgDays: round(deals.avgDays),
        medianDays: round(deals.medianDays),
      },
    };
  }

  async forecast(pipelineId?: string): Promise<ForecastBucketResponseDto[]> {
    if (pipelineId && !(await this.insights.pipelineExists(pipelineId))) {
      throw AppException.notFound(SALES_INSIGHT_MESSAGES.PIPELINE_NOT_FOUND);
    }
    return this.insights.forecast(pipelineId ?? null);
  }

  private toPeriod(query: InsightRangeQueryRequestDto): Period {
    const period = toPeriod(query.from.slice(0, 10), query.to.slice(0, 10));
    const days = periodDays(period);
    if (!(days >= 1 && days <= INSIGHT_MAX_RANGE_DAYS)) {
      throw AppException.badRequest(SALES_INSIGHT_MESSAGES.RANGE_INVALID);
    }
    return period;
  }
}
