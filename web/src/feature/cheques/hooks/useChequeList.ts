'use client';

import { useChequeSummaryQuery, useChequesQuery } from '@/api';
import { useUrlState } from '@/shared/hooks/useUrlState';

import { DIRECTION_LABELS, STATUS_LABELS } from '../constants/cheque-text';
import type { ChequeDirection, ChequeStatus } from './types';

const isDirection = (value: string): value is ChequeDirection =>
  value in DIRECTION_LABELS;
const isStatus = (value: string): value is ChequeStatus =>
  value in STATUS_LABELS;

/** The cheque list with its filters kept in the address bar (18.19). */
export function useChequeList() {
  const url = useUrlState();
  const directionParam = url.get('direction');
  const statusParam = url.get('status');
  const direction = isDirection(directionParam) ? directionParam : undefined;
  const status = isStatus(statusParam) ? statusParam : undefined;
  const search = url.get('q');
  const page = Number(url.get('page', '1')) || 1;
  const list = useChequesQuery({ direction, status, search, page });
  const summary = useChequeSummaryQuery();
  return {
    direction: direction ?? '',
    status: status ?? '',
    search,
    page,
    result: list.data,
    summary: summary.data ?? null,
    isLoading: list.isPending,
    hasError: list.isError,
    setDirection: (value: string) =>
      url.set({ direction: value || undefined, page: undefined }),
    setStatus: (value: string) =>
      url.set({ status: value || undefined, page: undefined }),
    setSearch: (value: string) =>
      url.set({ q: value || undefined, page: undefined }),
    setPage: (value: number) => url.set({ page: value }),
  };
}
