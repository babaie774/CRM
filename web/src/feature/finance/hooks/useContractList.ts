'use client';

import { useContractsQuery } from '@/api';
import { useUrlState } from '@/shared/hooks/useUrlState';

import { CONTRACT_STATUS_LABELS } from '../constants/finance-text';
import type { ContractStatus } from './types';

const isStatus = (value: string): value is ContractStatus =>
  value in CONTRACT_STATUS_LABELS;

export function useContractList() {
  const url = useUrlState();
  const statusParam = url.get('status');
  const status = isStatus(statusParam) ? statusParam : undefined;
  const search = url.get('q');
  const page = Number(url.get('page', '1')) || 1;
  const list = useContractsQuery({ status, search, page });
  return {
    status: status ?? '',
    search,
    page,
    result: list.data,
    isLoading: list.isPending,
    hasError: list.isError,
    setStatus: (value: string) =>
      url.set({ status: value || undefined, page: undefined }),
    setSearch: (value: string) =>
      url.set({ q: value || undefined, page: undefined }),
    setPage: (value: number) => url.set({ page: value }),
  };
}
