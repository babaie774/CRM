'use client';

import { useCallAiMutation, useCallInsightsQuery } from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';

export function useCallAi(callId: string) {
  const insights = useCallInsightsQuery(callId);
  return {
    insights: insights.data ?? [],
    isLoading: insights.isPending,
    hasError: insights.isError,
    run: mutationState(useCallAiMutation()),
  };
}
