'use client';

import {
  useAnswerRequestMutation,
  usePlanRequestsQuery,
  usePlansQuery,
  type PlanStatus,
} from '@/api';
import { useUrlState } from '@/shared/hooks/useUrlState';

import { PLAN_STATUS_LABELS } from '../constants/education-text';

import { mutationState } from '@/shared/hooks/mutation-state';

export function usePlans() {
  const url = useUrlState();
  const status = url.get('status');
  const filter = {
    page: Number(url.get('page', '1')) || 1,
    status: status in PLAN_STATUS_LABELS ? (status as PlanStatus) : undefined,
  };
  const list = usePlansQuery(filter);
  return {
    filter,
    result: list.data,
    isLoading: list.isPending,
    hasError: list.isError,
    requests: usePlanRequestsQuery('open').data ?? [],
    answer: mutationState(useAnswerRequestMutation()),
    set: (changes: Record<string, string | undefined>) =>
      url.set({ ...changes, page: undefined }),
    setPage: (page: number) => url.set({ page }),
  };
}
