'use client';

import { useCheckTaxMutation, useTaxSubmissionsQuery } from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';
import { useUrlState } from '@/shared/hooks/useUrlState';

import { TAX_STATUS_LABELS } from '../constants/finance-text';
import type { TaxSubmissionStatus } from './types';

const isStatus = (value: string): value is TaxSubmissionStatus =>
  value in TAX_STATUS_LABELS;

export function useTaxPage() {
  const url = useUrlState();
  const statusParam = url.get('status');
  const status = isStatus(statusParam) ? statusParam : undefined;
  const page = Number(url.get('page', '1')) || 1;
  const list = useTaxSubmissionsQuery({ status, page });
  const check = useCheckTaxMutation();
  return {
    status: status ?? '',
    page,
    result: list.data,
    isLoading: list.isPending,
    hasError: list.isError,
    check: mutationState(check),
    checkingId: check.isPending ? check.variables : null,
    setStatus: (value: string) =>
      url.set({ status: value || undefined, page: undefined }),
    setPage: (value: number) => url.set({ page: value }),
  };
}
