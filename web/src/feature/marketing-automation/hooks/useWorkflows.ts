'use client';

import {
  useDeleteWorkflowMutation,
  useSaveWorkflowMutation,
  useTestWorkflowMutation,
  useWorkflowsQuery,
  type SaveWorkflowInput,
} from '@/api';

export function useWorkflows() {
  const workflows = useWorkflowsQuery();
  const save = useSaveWorkflowMutation();
  const remove = useDeleteWorkflowMutation();
  const test = useTestWorkflowMutation();
  return {
    items: workflows.data ?? [],
    isLoading: workflows.isPending,
    hasError: workflows.isError,
    isSaving: save.isPending,
    saveError: save.error?.message,
    save: (input: SaveWorkflowInput & { id?: string }, onDone: () => void) =>
      save.mutate(input, { onSuccess: onDone }),
    isDeleting: remove.isPending,
    deleteError: remove.error?.message,
    remove: (id: string, onDone: () => void) =>
      remove.mutate(id, { onSuccess: onDone }),
    test: {
      run: (id: string, entityId: string) => test.mutate({ id, entityId }),
      reset: test.reset,
      result: test.data,
      isRunning: test.isPending,
      error: test.error?.message,
    },
  };
}
