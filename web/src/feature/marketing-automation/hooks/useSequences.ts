'use client';

import { useState } from 'react';

import {
  useDeleteSequenceMutation,
  useEnrollContactsMutation,
  useEnrollmentsQuery,
  useSaveSequenceMutation,
  useSequencesQuery,
  useStopEnrollmentMutation,
  type SaveSequenceInput,
} from '@/api';
import { useContactOptions } from '@/shared/hooks/useContactOptions';

export function useSequences() {
  const sequences = useSequencesQuery();
  const save = useSaveSequenceMutation();
  const remove = useDeleteSequenceMutation();
  return {
    items: sequences.data ?? [],
    isLoading: sequences.isPending,
    hasError: sequences.isError,
    isSaving: save.isPending,
    saveError: save.error?.message,
    save: (input: SaveSequenceInput & { id?: string }, onDone: () => void) =>
      save.mutate(input, { onSuccess: onDone }),
    isDeleting: remove.isPending,
    deleteError: remove.error?.message,
    remove: (id: string, onDone: () => void) =>
      remove.mutate(id, { onSuccess: onDone }),
  };
}

/** People of one sequence: list, add one contact, stop one. */
export function useEnrollments(sequenceId: string) {
  const [page, setPage] = useState(1);
  const list = useEnrollmentsQuery(sequenceId, page);
  const enroll = useEnrollContactsMutation();
  const stop = useStopEnrollmentMutation();
  const contact = useContactOptions();
  return {
    page,
    setPage,
    result: list.data ?? null,
    isLoading: list.isPending,
    contact,
    added: enroll.data,
    isEnrolling: enroll.isPending,
    enrollError: enroll.error?.message ?? stop.error?.message,
    enroll: () => {
      if (!contact.selected) return;
      enroll.mutate(
        { sequenceId, contactIds: [contact.selected.value] },
        { onSuccess: () => contact.setSelected(null) }
      );
    },
    isStopping: stop.isPending,
    stop: (enrollmentId: string) => stop.mutate({ sequenceId, enrollmentId }),
  };
}
