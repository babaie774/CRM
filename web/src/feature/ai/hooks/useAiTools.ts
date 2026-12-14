'use client';

import { useState } from 'react';

import {
  useAskReportMutation,
  useDealRiskQuery,
  useDraftMessageMutation,
  useLeadPriorityQuery,
  useTranscriptSearchQuery,
} from '@/api';
import { useSession } from '@/shared/hooks/auth/useSession';
import { mutationState } from '@/shared/hooks/mutation-state';

/** Lead priority, deal risk, drafts, questions and transcript search (14.01, 14.05–14.08). */
export function useAiTools() {
  const session = useSession();
  const priority = useLeadPriorityQuery();
  const risk = useDealRiskQuery();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const transcripts = useTranscriptSearchQuery(search, page);
  return {
    isManager: session.isManager,
    priority: priority.data ?? [],
    isPriorityLoading: priority.isPending,
    risk: risk.data ?? [],
    isRiskLoading: risk.isPending,
    hasError: priority.isError || risk.isError,
    transcripts: transcripts.data?.items ?? [],
    transcriptTotal: transcripts.data?.total ?? 0,
    transcriptLimit: transcripts.data?.limit ?? 0,
    page,
    setPage,
    search,
    setSearch: (value: string) => {
      setSearch(value);
      setPage(1);
    },
    draft: mutationState(useDraftMessageMutation()),
    ask: mutationState(useAskReportMutation()),
  };
}
