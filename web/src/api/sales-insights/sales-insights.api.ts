import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiSend } from '../http/request';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

/** Marketing add-on: sales reports and targets (13.x). */
export interface InsightRange {
  from: string;
  to: string;
}

export interface SalesFunnel {
  leads: {
    leads: number;
    responded: number;
    valid: number;
    converted: number;
    lost: number;
    invalid: number;
  };
  deals: { opened: number; won: number; lost: number; wonAmount: number };
}

interface LeadGroup {
  leads: number;
  valid: number;
  converted: number;
}

export interface SourceInsight extends LeadGroup {
  source: string;
}

export interface CampaignInsight extends LeadGroup {
  campaignId: string;
  name: string;
  spent: number;
}

export interface SourcesInsight {
  sources: SourceInsight[];
  campaigns: CampaignInsight[];
}

export interface ExpertInsight extends LeadGroup {
  userId: string;
  userName: string | null;
  responded: number;
  onTime: number;
  lost: number;
  medianResponseMinutes: number | null;
  won: number;
  wonAmount: number;
  openDeals: number;
  calls: number;
}

export interface ReasonCount {
  label: string | null;
  count: number;
}

export interface LostReasonsInsight {
  leads: ReasonCount[];
  deals: ReasonCount[];
}

export interface StageInsight {
  stageId: string;
  name: string;
  entered: number;
  advanced: number;
  lost: number;
  avgDaysInStage: number | null;
  openNow: number;
  staleNow: number;
  openValue: number;
}

export interface DurationInsight {
  count: number;
  avgDays: number | null;
  medianDays: number | null;
}

export interface ConversionTimeInsight {
  leads: DurationInsight;
  deals: DurationInsight;
}

export type ForecastBucketKey =
  'overdue' | 'd30' | 'd60' | 'd90' | 'later' | 'none';

export interface ForecastBucket {
  bucket: ForecastBucketKey;
  count: number;
  value: number;
  weighted: number;
}

export interface SalesTarget {
  id: string;
  userId: string | null;
  userName: string | null;
  startsOn: string;
  endsOn: string;
  wonAmount: number | null;
  wonDeals: number | null;
  convertedLeads: number | null;
  actual: { wonAmount: number; wonDeals: number; convertedLeads: number };
}

export interface SaveSalesTargetInput {
  userId: string | null;
  startsOn: string;
  endsOn: string;
  wonAmount: number | null;
  wonDeals: number | null;
  convertedLeads: number | null;
}

const INSIGHTS_AREA = 'sales-insights';

const useInsight = <T>(path: string, query: Record<string, string>) =>
  useTenantQuery([INSIGHTS_AREA, path, query], () =>
    apiGet<T>(`/sales-insights/${path}`, query)
  );

export const useSalesFunnelQuery = (range: InsightRange) =>
  useInsight<SalesFunnel>('funnel', { ...range });

export const useSourcesInsightQuery = (range: InsightRange) =>
  useInsight<SourcesInsight>('sources', { ...range });

export const useExpertsInsightQuery = (range: InsightRange) =>
  useInsight<ExpertInsight[]>('experts', { ...range });

export const useLostReasonsInsightQuery = (range: InsightRange) =>
  useInsight<LostReasonsInsight>('lost-reasons', { ...range });

export const useConversionTimeQuery = (range: InsightRange) =>
  useInsight<ConversionTimeInsight>('conversion-time', { ...range });

export const useStageInsightQuery = (range: InsightRange, pipelineId: string) =>
  useTenantQuery([INSIGHTS_AREA, 'stages', range, pipelineId], () =>
    pipelineId
      ? apiGet<StageInsight[]>('/sales-insights/stages', {
          ...range,
          pipelineId,
        })
      : Promise.resolve([])
  );

export const useForecastQuery = () =>
  useInsight<ForecastBucket[]>('forecast', {});

export const useSalesTargetsQuery = () =>
  useTenantQuery([INSIGHTS_AREA, 'targets'], () =>
    apiGet<SalesTarget[]>('/sales-targets')
  );

const useTargetMutation = <T>(run: (input: T) => Promise<unknown>) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: run,
    onSuccess: () => invalidateAreas(client, [INSIGHTS_AREA]),
  });
};

export const useSaveSalesTargetMutation = () =>
  useTargetMutation((input: SaveSalesTargetInput) =>
    apiSend<SalesTarget>('POST', '/sales-targets', input)
  );

export const useDeleteSalesTargetMutation = () =>
  useTargetMutation((id: string) =>
    apiSend<null>('DELETE', `/sales-targets/${id}`)
  );
