'use client';

import { useContactListQuery, type LifecycleStage } from '@/api';
import { useUrlState } from '@/shared/hooks/useUrlState';

import { STAGE_LABELS } from '../constants/contacts-text';

const isStage = (value: string): value is LifecycleStage =>
  value in STAGE_LABELS;

export function useContactList() {
  const url = useUrlState();
  const search = url.get('search');
  const stageParam = url.get('stage');
  const page = Number(url.get('page', '1')) || 1;
  const stage = isStage(stageParam) ? stageParam : undefined;
  const query = useContactListQuery({
    search: search || undefined,
    lifecycleStage: stage,
    page,
  });

  return {
    search,
    stage: stage ?? '',
    page,
    result: query.data,
    isLoading: query.isPending,
    hasError: query.isError,
    setSearch: (value: string) => url.set({ search: value, page: undefined }),
    setStage: (value: string) => url.set({ stage: value, page: undefined }),
    setPage: (value: number) => url.set({ page: value }),
  };
}
