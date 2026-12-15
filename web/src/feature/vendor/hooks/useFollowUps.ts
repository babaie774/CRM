'use client';

import { useState } from 'react';

import { useFollowUpDoneMutation, useFollowUpsQuery } from '@/api';

import type { FollowUpStatus } from './types';

const PAGE_LIMIT = 20;

/** Customers whose use dropped or stopped, for their success owner (29.05). */
export function useFollowUps() {
  const [status, setStatus] = useState<FollowUpStatus | ''>('open');
  const [page, setPage] = useState(1);
  const query = useFollowUpsQuery({ status, page });
  const done = useFollowUpDoneMutation();
  return {
    status,
    setStatus: (value: FollowUpStatus | '') => {
      setStatus(value);
      setPage(1);
    },
    rows: query.data?.items ?? [],
    total: query.data?.total ?? 0,
    page,
    limit: PAGE_LIMIT,
    setPage,
    isLoading: query.isPending,
    hasError: query.isError,
    doneError: done.error?.message,
    doingId: done.isPending ? done.variables : undefined,
    markDone: (id: string) => done.mutate(id),
  };
}
