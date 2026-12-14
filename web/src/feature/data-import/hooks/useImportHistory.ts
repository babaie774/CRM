'use client';

import { useState } from 'react';

import { useDeleteImportMutation, useImportJobsQuery } from '@/api';

export function useImportHistory() {
  const [page, setPage] = useState(1);
  const jobs = useImportJobsQuery(page);
  const remover = useDeleteImportMutation();
  return {
    page,
    setPage,
    isLoading: jobs.isPending,
    error: jobs.error?.message,
    items: jobs.data?.items ?? [],
    total: jobs.data?.total ?? 0,
    limit: jobs.data?.limit ?? 1,
    remove: (id: string) => remover.mutate(id),
    removingId: remover.isPending ? remover.variables : undefined,
  };
}

export type ImportHistoryState = ReturnType<typeof useImportHistory>;
