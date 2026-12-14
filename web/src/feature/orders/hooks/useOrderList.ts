'use client';

import { useOrderListQuery, type OrderStatus } from '@/api';
import { useUrlState } from '@/shared/hooks/useUrlState';

import { STATUS_LABELS } from '../constants/orders-text';

const isStatus = (value: string): value is OrderStatus =>
  value in STATUS_LABELS;

export function useOrderList() {
  const url = useUrlState();
  const statusParam = url.get('status');
  const status = isStatus(statusParam) ? statusParam : undefined;
  const page = Number(url.get('page', '1')) || 1;
  const query = useOrderListQuery({ status, page });
  return {
    status: status ?? '',
    page,
    result: query.data,
    isLoading: query.isPending,
    hasError: query.isError,
    setStatus: (value: string) => url.set({ status: value, page: undefined }),
    setPage: (value: number) => url.set({ page: value }),
  };
}
