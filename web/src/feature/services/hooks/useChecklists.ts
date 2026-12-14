'use client';

import {
  useSaveServiceChecklistMutation,
  useServiceChecklistsQuery,
} from '@/api';
import { useSession } from '@/shared/hooks/auth/useSession';
import { mutationState } from '@/shared/hooks/mutation-state';

export function useChecklistsPage() {
  const list = useServiceChecklistsQuery();
  const save = useSaveServiceChecklistMutation();
  const session = useSession();
  return {
    checklists: list.data ?? [],
    isLoading: list.isPending,
    hasError: list.isError,
    canEdit: session.isManager,
    save: mutationState(save),
  };
}
