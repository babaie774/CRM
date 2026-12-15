'use client';

import { useState } from 'react';

import {
  useDeleteLeadSourceMutation,
  useLeadSourceEventsQuery,
  useLeadSourcesQuery,
  useSaveLeadSourceMutation,
} from '@/api';
import { useSession } from '@/shared/hooks/auth/useSession';
import { mutationState } from '@/shared/hooks/mutation-state';

/** Outside lead sources of the business (02.13). */
export function useLeadSources() {
  const session = useSession();
  const list = useLeadSourcesQuery();
  const save = useSaveLeadSourceMutation();
  const remove = useDeleteLeadSourceMutation();
  return {
    sources: list.data ?? [],
    isLoading: list.isPending,
    hasError: list.isError,
    canEdit: session.isManager,
    origin: typeof window === 'undefined' ? '' : window.location.origin,
    save: mutationState(save),
    remove: mutationState(remove),
  };
}

export function useLeadSourceEvents(id: string) {
  const [page, setPage] = useState(1);
  const events = useLeadSourceEventsQuery(id, page);
  return {
    page,
    setPage,
    result: events.data,
    isLoading: events.isPending,
    hasError: events.isError,
  };
}

export type LeadSourcesState = ReturnType<typeof useLeadSources>;
