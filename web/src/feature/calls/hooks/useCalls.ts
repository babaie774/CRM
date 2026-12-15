'use client';

import { useState } from 'react';

import {
  useCallLeadMutation,
  useCallRecordingMutation,
  useCallResultMutation,
  useCallsQuery,
  useCallStatsQuery,
  useDialMutation,
  useTransferCallMutation,
  type CallDirection,
  type CallOutcome,
  type CallResultInput,
  type CallStatus,
} from '@/api';
import { useSession } from '@/shared/hooks/auth/useSession';
import { useUrlState } from '@/shared/hooks/useUrlState';
import { useUserOptions } from '@/shared/hooks/useUserOptions';
import { todayInputDate } from '@/shared/utils/format';

import {
  DIRECTION_LABELS,
  OUTCOME_LABELS,
  STATUS_LABELS,
} from '../constants/calls-text';

const pick = <T extends string>(
  value: string,
  labels: Record<T, string>
): T | undefined => (value in labels ? (value as T) : undefined);

export function useCalls() {
  const url = useUrlState();
  const session = useSession();
  const filter = {
    page: Number(url.get('page', '1')) || 1,
    direction: pick<CallDirection>(url.get('direction', ''), DIRECTION_LABELS),
    status: pick<CallStatus>(url.get('status', ''), STATUS_LABELS),
    outcome: pick<CallOutcome>(url.get('outcome', ''), OUTCOME_LABELS),
    needsResult: url.get('open') === '1' ? true : undefined,
  };
  const list = useCallsQuery(filter);
  const result = useCallResultMutation();
  const transfer = useTransferCallMutation();
  const lead = useCallLeadMutation();
  const recording = useCallRecordingMutation();

  return {
    filter,
    result: list.data,
    isLoading: list.isPending,
    hasError: list.isError,
    isManager: session.isManager,
    hasAiTools: session.hasPackage('marketing'),
    users: useUserOptions(),
    set: (changes: Record<string, string | undefined>) =>
      url.set({ ...changes, page: undefined }),
    setPage: (page: number) => url.set({ page }),
    saveResult: {
      isSaving: result.isPending,
      error: result.error?.message,
      run: (id: string, input: CallResultInput, onDone: () => void) =>
        result.mutate(
          {
            ...input,
            id,
            nextActionAt: input.nextActionAt
              ? new Date(input.nextActionAt).toISOString()
              : undefined,
          },
          { onSuccess: onDone }
        ),
    },
    transfer: {
      isSaving: transfer.isPending,
      error: transfer.error?.message,
      run: (
        input: { id: string; userId: string; note?: string },
        onDone: () => void
      ) => transfer.mutate(input, { onSuccess: onDone }),
    },
    makeLead: {
      isBusy: lead.isPending,
      error: lead.error?.message,
      run: (id: string) => lead.mutate(id),
    },
    openRecording: {
      error: recording.error?.message,
      run: (id: string) =>
        recording.mutate(id, {
          onSuccess: data => window.open(data.url, '_blank', 'noopener'),
        }),
    },
  };
}

export function useCallStats(isEnabled: boolean) {
  const [range, setRange] = useState({
    from: todayInputDate(),
    to: todayInputDate(),
  });
  const stats = useCallStatsQuery(range, isEnabled);
  return {
    range,
    setRange: (key: 'from' | 'to', value: string) =>
      setRange(current => ({ ...current, [key]: value })),
    rows: stats.data ?? [],
    isLoading: stats.isPending,
  };
}

export function useDial() {
  const dial = useDialMutation();
  return {
    isBusy: dial.isPending,
    isSent: dial.isSuccess,
    error: dial.error?.message,
    run: (input: { number?: string; contactId?: string }) => dial.mutate(input),
  };
}

export type CallsState = ReturnType<typeof useCalls>;
