'use client';

import {
  useInvoiceListQuery,
  useInvoiceSummaryQuery,
  type InvoiceKind,
} from '@/api';
import { useUrlState } from '@/shared/hooks/useUrlState';

import { KIND_LABELS } from '../constants/invoices-text';

const isKind = (value: string): value is InvoiceKind => value in KIND_LABELS;

export function useInvoiceList() {
  const url = useUrlState();
  const kindParam = url.get('kind');
  const kind = isKind(kindParam) ? kindParam : undefined;
  const isOverdue = url.get('overdue') === 'true' || undefined;
  const page = Number(url.get('page', '1')) || 1;
  const list = useInvoiceListQuery({ kind, isOverdue, page });
  const summary = useInvoiceSummaryQuery();

  return {
    kind: kind ?? '',
    isOverdue: Boolean(isOverdue),
    page,
    result: list.data,
    summary: summary.data,
    isLoading: list.isPending,
    hasError: list.isError,
    setFilter: (filter: { kind?: string; overdue?: string }) =>
      url.set({ kind: filter.kind, overdue: filter.overdue, page: undefined }),
    setPage: (value: number) => url.set({ page: value }),
  };
}
