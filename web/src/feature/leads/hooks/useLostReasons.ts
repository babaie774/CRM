'use client';

import {
  useDeleteLostReasonMutation,
  useLostReasonsQuery,
  useSaveLostReasonMutation,
} from '@/api';

export interface LostReasonInput {
  id?: string;
  label: string;
  sortOrder: number;
  isActive: boolean;
}

export function useLostReasons() {
  const reasons = useLostReasonsQuery();
  const save = useSaveLostReasonMutation();
  const remove = useDeleteLostReasonMutation();

  return {
    reasons: reasons.data ?? [],
    isLoading: reasons.isPending,
    hasError: reasons.isError,
    isSaving: save.isPending,
    saveError: save.error?.message,
    save: (input: LostReasonInput, onDone: () => void) =>
      save.mutate(
        { ...input, label: input.label.trim() },
        { onSuccess: onDone }
      ),
    isDeleting: remove.isPending,
    deleteError: remove.error?.message,
    remove: (id: string, onDone: () => void) =>
      remove.mutate(id, { onSuccess: onDone }),
  };
}
