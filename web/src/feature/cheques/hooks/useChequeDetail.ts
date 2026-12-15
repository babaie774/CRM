'use client';

import {
  useChequeQuery,
  useChequeStatusMutation,
  useDeleteChequeMutation,
} from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';

export function useChequeDetail(id: string) {
  const cheque = useChequeQuery(id);
  const status = useChequeStatusMutation();
  const remove = useDeleteChequeMutation();
  return {
    cheque: cheque.data ?? null,
    isLoading: cheque.isPending,
    hasError: cheque.isError,
    changeStatus: mutationState(status),
    remove: mutationState(remove),
  };
}
