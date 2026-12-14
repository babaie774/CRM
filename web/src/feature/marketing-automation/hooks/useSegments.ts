'use client';

import {
  useDeleteSegmentMutation,
  usePreviewSegmentMutation,
  useSaveSegmentMutation,
  useSegmentsQuery,
  type SegmentCondition,
} from '@/api';
import { useUserOptions } from '@/shared/hooks/useUserOptions';

export function useSegments() {
  const segments = useSegmentsQuery();
  const save = useSaveSegmentMutation();
  const remove = useDeleteSegmentMutation();
  const preview = usePreviewSegmentMutation();
  return {
    items: segments.data ?? [],
    isLoading: segments.isPending,
    hasError: segments.isError,
    users: useUserOptions(),
    isSaving: save.isPending,
    saveError: save.error?.message ?? preview.error?.message,
    save: (
      input: { id?: string; name: string; conditions: SegmentCondition[] },
      onDone: () => void
    ) => save.mutate(input, { onSuccess: onDone }),
    isDeleting: remove.isPending,
    deleteError: remove.error?.message,
    remove: (id: string, onDone: () => void) =>
      remove.mutate(id, { onSuccess: onDone }),
    preview: {
      run: (conditions: SegmentCondition[]) => preview.mutate(conditions),
      reset: preview.reset,
      result: preview.data,
      isRunning: preview.isPending,
    },
  };
}
