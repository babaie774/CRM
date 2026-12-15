'use client';

import {
  useCancelTaskMutation,
  useCompleteTaskMutation,
  useDeleteTaskMutation,
  useReopenTaskMutation,
  useTaskQuery,
} from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';

/** One task with its complete, cancel, reopen and delete actions. */
export function useTaskDetail(id: string) {
  const task = useTaskQuery(id);
  return {
    task: task.data,
    isLoading: task.isPending,
    hasError: task.isError,
    complete: mutationState(useCompleteTaskMutation()),
    cancel: mutationState(useCancelTaskMutation()),
    reopen: mutationState(useReopenTaskMutation()),
    remove: mutationState(useDeleteTaskMutation()),
  };
}
