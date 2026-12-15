'use client';

import { useState } from 'react';

import {
  useDeskCloseMutation,
  useDeskReplyMutation,
  useDeskThreadQuery,
  useDeskThreadsQuery,
} from '@/api';

import type { SupportThreadStatus } from './types';

const PAGE_LIMIT = 20;

/** The vendor's list of support conversations (29.07). */
export function useSupportDesk() {
  const [status, setStatus] = useState<SupportThreadStatus | ''>('open');
  const [page, setPage] = useState(1);
  const query = useDeskThreadsQuery({ status, page });
  return {
    status,
    setStatus: (value: SupportThreadStatus | '') => {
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
  };
}

/** One conversation on the vendor side: read, answer, close (29.07). */
export function useDeskThread(id: string) {
  const thread = useDeskThreadQuery(id);
  const reply = useDeskReplyMutation();
  const close = useDeskCloseMutation();
  return {
    thread: thread.data ?? null,
    isLoading: thread.isPending,
    hasError: thread.isError,
    isReplying: reply.isPending,
    replyError: reply.error?.message,
    reply: (body: string, done: () => void) =>
      reply.mutate({ id, body }, { onSuccess: done }),
    isClosing: close.isPending,
    closeError: close.error?.message,
    close: () => close.mutate(id),
  };
}
