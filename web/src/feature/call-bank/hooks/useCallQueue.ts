'use client';

import { useState } from 'react';

import {
  useBankRecordQuery,
  useCallListsQuery,
  useNextRecordMutation,
  useReleaseRecordMutation,
  useSaveCallResultMutation,
  type CallResultOutcome,
  type SaveCallResultInput,
} from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';
import { useUrlState } from '@/shared/hooks/useUrlState';

/** The operator's screen: take the next number, call, save the result (27.05–27.08). */
export function useCallQueue() {
  const url = useUrlState();
  const listId = url.get('list') || null;
  const lists = useCallListsQuery();
  const [recordId, setRecordId] = useState<string | null>(null);
  const [isEmpty, setIsEmpty] = useState(false);
  const [lastResult, setLastResult] = useState<CallResultOutcome | null>(null);
  const detail = useBankRecordQuery(recordId);
  const next = useNextRecordMutation();
  const release = useReleaseRecordMutation();
  const result = useSaveCallResultMutation();

  return {
    lists: lists.data ?? [],
    listId,
    setListId: (id: string) => url.set({ list: id || undefined }),
    detail: recordId ? (detail.data ?? null) : null,
    isLoading: Boolean(recordId) && detail.isPending,
    hasError: detail.isError,
    isEmpty,
    lastResult,
    next: {
      ...mutationState(next),
      run: () =>
        next.mutate(listId, {
          onSuccess: found => {
            setLastResult(null);
            setIsEmpty(!found);
            setRecordId(found?.record.id ?? null);
          },
        }),
    },
    release: {
      ...mutationState(release),
      run: (id: string) =>
        release.mutate(id, { onSuccess: () => setRecordId(null) }),
    },
    result: {
      ...mutationState(result),
      run: (input: SaveCallResultInput & { id: string }) =>
        result.mutate(input, {
          onSuccess: saved => {
            setLastResult(saved);
            setRecordId(null);
          },
        }),
    },
  };
}
