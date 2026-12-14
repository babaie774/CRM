'use client';

import { useDailyReportsQuery, useReportFeedbackMutation } from '@/api';
import { useUrlState } from '@/shared/hooks/useUrlState';

import { mutationState } from '@/shared/hooks/mutation-state';

export function useDailyReports() {
  const url = useUrlState();
  const filter = {
    page: Number(url.get('page', '1')) || 1,
    contactId: url.get('contact') || undefined,
    from: url.get('from') || undefined,
    to: url.get('to') || undefined,
    hasNoFeedback: url.get('open') === '1' ? true : undefined,
  };
  const list = useDailyReportsQuery(filter);
  return {
    filter,
    result: list.data,
    isLoading: list.isPending,
    hasError: list.isError,
    feedback: mutationState(useReportFeedbackMutation()),
    set: (changes: Record<string, string | undefined>) =>
      url.set({ ...changes, page: undefined }),
    setPage: (page: number) => url.set({ page }),
  };
}
