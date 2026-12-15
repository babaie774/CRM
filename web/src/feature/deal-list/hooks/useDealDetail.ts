'use client';

import {
  useDealHistoryQuery,
  useDealOrderMutation,
  useDealQuery,
  useDeleteDealMutation,
  useLoseDealMutation,
  usePipelinesQuery,
  useReopenDealMutation,
  useWinDealMutation,
} from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';
import { useSession } from '@/shared/hooks/auth/useSession';

/** One deal, its stage history and the close, reopen and delete actions. */
export function useDealDetail(id: string) {
  const session = useSession();
  const deal = useDealQuery(id);
  const history = useDealHistoryQuery(id);
  const pipelines = usePipelinesQuery();
  const win = useWinDealMutation();
  const lose = useLoseDealMutation();
  const reopen = useReopenDealMutation();
  const order = useDealOrderMutation();
  const remove = useDeleteDealMutation();
  const pipeline = (pipelines.data ?? []).find(
    item => item.id === deal.data?.pipelineId
  );

  return {
    deal: deal.data,
    isLoading: deal.isPending,
    hasError: deal.isError,
    history: history.data ?? [],
    isHistoryLoading: history.isPending,
    stages: (pipeline?.stages ?? []).map(stage => ({
      value: stage.id,
      label: stage.name,
    })),
    canDelete: session.isManager,
    win: mutationState(win),
    lose: mutationState(lose),
    reopen: mutationState(reopen),
    order: mutationState(order),
    remove: mutationState(remove),
  };
}
