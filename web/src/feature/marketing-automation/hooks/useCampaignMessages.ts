'use client';

import { useState } from 'react';

import {
  useCampaignMessagesQuery,
  useCancelMessageMutation,
  useScheduleMessageMutation,
  type ScheduleMessageInput,
} from '@/api';

import { useMessageOptions } from './useOptionLists';

export function useCampaignMessages() {
  const [page, setPage] = useState(1);
  const list = useCampaignMessagesQuery(page);
  const schedule = useScheduleMessageMutation();
  const cancel = useCancelMessageMutation();
  return {
    page,
    setPage,
    result: list.data ?? null,
    isLoading: list.isPending,
    hasError: list.isError,
    options: useMessageOptions(),
    isSaving: schedule.isPending,
    saveError: schedule.error?.message,
    schedule: (input: ScheduleMessageInput, onDone: () => void) =>
      schedule.mutate(input, { onSuccess: onDone }),
    isCancelling: cancel.isPending,
    cancelError: cancel.error?.message,
    cancel: (id: string, onDone: () => void) =>
      cancel.mutate(id, { onSuccess: onDone }),
  };
}
