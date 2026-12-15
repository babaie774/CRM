'use client';

import {
  useDealListQuery,
  usePipelinesQuery,
  type DealSortField,
  type DealStatus,
} from '@/api';
import { useUrlState } from '@/shared/hooks/useUrlState';
import { useUserOptions } from '@/shared/hooks/useUserOptions';

import { DEAL_STATUS_LABELS, SORT_LABELS } from '../constants/deal-list-text';

const DEFAULT_SORT = 'createdAt:DESC';

const isStatus = (value: string): value is DealStatus =>
  value in DEAL_STATUS_LABELS;

export function useDealList() {
  const url = useUrlState();
  const statusParam = url.get('status', '');
  const sortParam = url.get('sort', DEFAULT_SORT);
  const sort = sortParam in SORT_LABELS ? sortParam : DEFAULT_SORT;
  const [sortBy, sortDirection] = sort.split(':') as [
    DealSortField,
    'ASC' | 'DESC',
  ];
  const filter = {
    page: Number(url.get('page', '1')) || 1,
    pipelineId: url.get('pipeline') || undefined,
    status: isStatus(statusParam) ? statusParam : undefined,
    search: url.get('q') || undefined,
    isStale: url.get('stale') === '1' ? true : undefined,
    ownerUserId: url.get('owner') || undefined,
    closeFrom: url.get('from') || undefined,
    closeTo: url.get('to') || undefined,
    sortBy,
    sortDirection,
  };
  const list = useDealListQuery(filter);
  const pipelines = usePipelinesQuery();
  const owners = useUserOptions();

  return {
    filter: { ...filter, sort },
    result: list.data,
    isLoading: list.isPending,
    hasError: list.isError,
    pipelines: pipelines.data ?? [],
    owners,
    set: (changes: Record<string, string | undefined>) =>
      url.set({ ...changes, page: undefined }),
    setPage: (page: number) => url.set({ page }),
  };
}
