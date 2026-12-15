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
  const number = Number(url.get('number')) || undefined;
  const issuedFrom = url.get('from') || undefined;
  const issuedTo = url.get('to') || undefined;
  const list = useInvoiceListQuery({
    kind,
    isOverdue,
    number,
    issuedFrom,
    issuedTo,
    page,
  });
  const summary = useInvoiceSummaryQuery();

  return {
    kind: kind ?? '',
    isOverdue: Boolean(isOverdue),
    number: url.get('number'),
    issuedFrom: issuedFrom ?? '',
    issuedTo: issuedTo ?? '',
    setSearch: (changes: { number?: string; from?: string; to?: string }) =>
      url.set({ ...changes, page: undefined }),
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
