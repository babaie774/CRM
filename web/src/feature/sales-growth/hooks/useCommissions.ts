'use client';

import {
  useAddCommissionMutation,
  useCommissionStatusMutation,
  useCommissionsQuery,
  useDealListQuery,
  type AddCommissionInput,
  type CommissionStatus,
} from '@/api';
import { useSession } from '@/shared/hooks/auth/useSession';
import { useUrlState } from '@/shared/hooks/useUrlState';
import { useUserOptions } from '@/shared/hooks/useUserOptions';

import { COMMISSION_STATUS_LABELS } from '../constants/sales-growth-text';

const isStatus = (value: string): value is CommissionStatus =>
  value in COMMISSION_STATUS_LABELS;

export function useCommissions() {
  const url = useUrlState();
  const statusParam = url.get('status', '');
  const status = isStatus(statusParam) ? statusParam : undefined;
  const page = Number(url.get('page', '1')) || 1;
  const list = useCommissionsQuery({ page, status });
  const add = useAddCommissionMutation();
  const move = useCommissionStatusMutation();
  const session = useSession();

  return {
    status: status ?? '',
    page,
    result: list.data,
    isLoading: list.isPending,
    hasError: list.isError,
    isManager: session.isManager,
    setStatus: (value: string) =>
      url.set({ status: value || undefined, page: undefined }),
    setPage: (value: number) => url.set({ page: value }),
    isSaving: add.isPending,
    saveError: add.error?.message,
    add: (input: AddCommissionInput, onDone: () => void) =>
      add.mutate(input, { onSuccess: onDone }),
    isMoving: move.isPending,
    moveError: move.error?.message,
    move: (id: string, next: CommissionStatus) =>
      move.mutate({ id, status: next }),
  };
}

/** Won deals and members, for the add form. */
export function useCommissionFormOptions() {
  const deals = useDealListQuery({
    page: 1,
    status: 'won',
    sortBy: 'createdAt',
    sortDirection: 'DESC',
  });
  return {
    deals: (deals.data?.items ?? []).map(deal => ({
      value: deal.id,
      label: deal.title,
    })),
    users: useUserOptions(),
  };
}
