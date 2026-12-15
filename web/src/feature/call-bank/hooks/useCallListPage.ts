'use client';

import {
  useActivateRowsMutation,
  useBankRecordsQuery,
  useCallListQuery,
  useCallListStatsQuery,
  useRechargeListMutation,
  useReopenRecordMutation,
  useSaveCallListMutation,
  type BankRecordStatus,
} from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';
import { useUrlState } from '@/shared/hooks/useUrlState';

/** One list: its figures, rows, activation and new rounds (27.02–27.04, 27.09). */
export function useCallListPage(id: string) {
  const url = useUrlState();
  const filter = {
    page: Number(url.get('page', '1')) || 1,
    status: (url.get('status') || undefined) as BankRecordStatus | undefined,
    search: url.get('q') || undefined,
  };
  const list = useCallListQuery(id);
  const stats = useCallListStatsQuery(id);
  const records = useBankRecordsQuery(id, filter);

  return {
    list: list.data ?? null,
    isLoading: list.isPending,
    hasError: list.isError,
    stats: stats.data ?? null,
    records: records.data?.items ?? [],
    total: records.data?.total ?? 0,
    limit: records.data?.limit ?? 0,
    isRecordsLoading: records.isPending,
    filter,
    setFilter: (changes: { status?: string; q?: string; page?: number }) =>
      url.set({ page: undefined, ...changes }),
    save: mutationState(useSaveCallListMutation()),
    activate: mutationState(useActivateRowsMutation()),
    recharge: mutationState(useRechargeListMutation()),
    reopen: mutationState(useReopenRecordMutation()),
  };
}
