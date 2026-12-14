'use client';

import {
  useDeletePipelineMutation,
  usePipelinesQuery,
  useSavePipelineMutation,
  type SavePipelineInput,
} from '@/api';

export function usePipelineSettings() {
  const pipelines = usePipelinesQuery();
  const save = useSavePipelineMutation();
  const remove = useDeletePipelineMutation();
  return {
    items: pipelines.data ?? [],
    isLoading: pipelines.isPending,
    hasError: pipelines.isError,
    isSaving: save.isPending,
    saveError: save.error?.message,
    save: (input: SavePipelineInput & { id?: string }, onDone: () => void) =>
      save.mutate(input, { onSuccess: onDone }),
    isDeleting: remove.isPending,
    deleteError: remove.error?.message,
    remove: (id: string, onDone: () => void) =>
      remove.mutate(id, { onSuccess: onDone }),
  };
}
