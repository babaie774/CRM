'use client';

import { useState } from 'react';

import {
  useAutomationRunActionMutation,
  useAutomationRunsQuery,
  useAutomationSummaryQuery,
  type AutomationRunAction,
  type AutomationRunStatus,
} from '@/api';

export function useAutomationRuns() {
  const [status, setStatus] = useState<AutomationRunStatus | undefined>();
  const [page, setPage] = useState(1);
  const runs = useAutomationRunsQuery({ status, page });
  const summary = useAutomationSummaryQuery();
  const action = useAutomationRunActionMutation();

  return {
    status,
    setStatus: (next: AutomationRunStatus | undefined) => {
      setStatus(next);
      setPage(1);
    },
    page,
    setPage,
    result: runs.data,
    summary: summary.data,
    isLoading: runs.isPending,
    hasError: runs.isError,
    actingId: action.isPending ? (action.variables?.id ?? null) : null,
    actionError: action.error?.message,
    act: (id: string, kind: AutomationRunAction) =>
      action.mutate({ id, action: kind }),
  };
}
