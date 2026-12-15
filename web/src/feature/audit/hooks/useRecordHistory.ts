'use client';

import { useState } from 'react';

import { useAuditHistoryQuery, type AuditEntry } from '@/api';
import { useUserOptions } from '@/shared/hooks/useUserOptions';

export type { AuditEntry };

/** One record's change history with the names of the people who made it. */
export function useRecordHistory(entityType: string, entityId: string) {
  const [page, setPage] = useState(1);
  const query = useAuditHistoryQuery(entityType, entityId, page);
  const users = useUserOptions();
  const userName = (id: string | null): string | null =>
    users.find(user => user.value === id)?.label ?? null;
  return {
    entries: query.data?.items ?? [],
    total: query.data?.total ?? 0,
    limit: query.data?.limit ?? 20,
    page,
    setPage,
    isLoading: query.isPending,
    hasError: query.isError,
    userName,
  };
}
