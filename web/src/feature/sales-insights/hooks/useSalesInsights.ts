'use client';

import {
  useConversionTimeQuery,
  useExpertsInsightQuery,
  useForecastQuery,
  useLostReasonsInsightQuery,
  usePipelinesQuery,
  useSalesFunnelQuery,
  useSourcesInsightQuery,
  useStageInsightQuery,
} from '@/api';
import { useUrlState } from '@/shared/hooks/useUrlState';
import { daysAgoInputDate, todayInputDate } from '@/shared/utils/format';

const DEFAULT_DAYS = 29;

export function useSalesInsights() {
  const url = useUrlState();
  const range = {
    from: url.get('from', daysAgoInputDate(DEFAULT_DAYS)),
    to: url.get('to', todayInputDate()),
  };
  const pipelines = usePipelinesQuery();
  const pipelineId =
    url.get('pipeline') ||
    pipelines.data?.find(pipeline => pipeline.isDefault)?.id ||
    pipelines.data?.[0]?.id ||
    '';

  return {
    range,
    pipelineId,
    pipelines: pipelines.data ?? [],
    setRange: (key: 'from' | 'to', value: string) => url.set({ [key]: value }),
    setPipeline: (value: string) => url.set({ pipeline: value }),
    funnel: useSalesFunnelQuery(range),
    sources: useSourcesInsightQuery(range),
    experts: useExpertsInsightQuery(range),
    lostReasons: useLostReasonsInsightQuery(range),
    conversion: useConversionTimeQuery(range),
    stages: useStageInsightQuery(range, pipelineId),
    forecast: useForecastQuery(),
  };
}
