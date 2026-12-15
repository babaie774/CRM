import { Period } from '@modules/base/core/domain/util';

import { SalesTarget } from '../entity';

import {
  CampaignRow,
  CountRow,
  DealFunnel,
  DurationFigures,
  ExpertDealRow,
  ExpertLeadRow,
  ForecastRow,
  LeadFunnel,
  SourceRow,
  StageRow,
  TargetActuals,
} from './sales-insight.types';

/** Read-only SQL over lead, deal, campaign and activity tables. */
export interface SalesInsightRepositoryPort {
  leadFunnel(period: Period): Promise<LeadFunnel>;
  dealFunnel(period: Period): Promise<DealFunnel>;
  sources(period: Period): Promise<SourceRow[]>;
  campaigns(period: Period): Promise<CampaignRow[]>;
  expertLeads(period: Period): Promise<ExpertLeadRow[]>;
  expertDeals(period: Period): Promise<ExpertDealRow[]>;
  leadLostReasons(period: Period): Promise<CountRow[]>;
  dealLostReasons(period: Period): Promise<CountRow[]>;
  pipelineExists(pipelineId: string): Promise<boolean>;
  stages(pipelineId: string, period: Period): Promise<StageRow[]>;
  leadConversionTime(period: Period): Promise<DurationFigures>;
  dealConversionTime(period: Period): Promise<DurationFigures>;
  forecast(pipelineId: string | null): Promise<ForecastRow[]>;
  targetActuals(userId: string | null, period: Period): Promise<TargetActuals>;
}

export const SALES_INSIGHT_REPOSITORY_TOKEN = Symbol(
  'SALES_INSIGHT_REPOSITORY_TOKEN'
);

export interface SalesTargetRepositoryPort {
  findRecent(limit: number): Promise<SalesTarget[]>;
  findById(id: string): Promise<SalesTarget | null>;
  count(): Promise<number>;
  create(values: Partial<SalesTarget>): Promise<SalesTarget>;
  save(target: SalesTarget): Promise<SalesTarget>;
  softDelete(id: string): Promise<void>;
}

export const SALES_TARGET_REPOSITORY_TOKEN = Symbol(
  'SALES_TARGET_REPOSITORY_TOKEN'
);
