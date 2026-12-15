'use client';

import { useCustomersQuery } from '@/api';
import { useUrlState } from '@/shared/hooks/useUrlState';

import type { ChurnRisk, SubscriptionStatus } from './types';

export function useCustomersPage() {
  const url = useUrlState();
  const filter = {
    search: url.get('q'),
    status: url.get('status') as SubscriptionStatus | '',
    risk: url.get('risk') as ChurnRisk | '',
    page: Number(url.get('page', '1')) || 1,
  };
  const list = useCustomersQuery(filter);
  return {
    filter,
    rows: list.data?.items ?? [],
    total: list.data?.total ?? 0,
    limit: list.data?.limit ?? 0,
    isLoading: list.isPending,
    hasError: list.isError,
    setFilter: (changes: Record<string, string | undefined>) =>
      url.set({ ...changes, page: undefined }),
    setPage: (page: number) => url.set({ page }),
  };
}
