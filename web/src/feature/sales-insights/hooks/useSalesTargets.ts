'use client';

import {
  useDeleteSalesTargetMutation,
  useSalesTargetsQuery,
  useSaveSalesTargetMutation,
  type SaveSalesTargetInput,
} from '@/api';
import { useUserOptions } from '@/shared/hooks/useUserOptions';

export function useSalesTargets() {
  const targets = useSalesTargetsQuery();
  const save = useSaveSalesTargetMutation();
  const remove = useDeleteSalesTargetMutation();
  return {
    items: targets.data ?? [],
    isLoading: targets.isPending,
    hasError: targets.isError,
    users: useUserOptions(),
    isSaving: save.isPending,
    saveError: save.error?.message,
    save: (input: SaveSalesTargetInput, onDone: () => void) =>
      save.mutate(input, { onSuccess: onDone }),
    isDeleting: remove.isPending,
    deleteError: remove.error?.message,
    remove: (id: string, onDone: () => void) =>
      remove.mutate(id, { onSuccess: onDone }),
  };
}
