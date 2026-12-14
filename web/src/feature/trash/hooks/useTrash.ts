'use client';

import { useState } from 'react';

import {
  useRestoreTrashItemMutation,
  useTrashItemsQuery,
  useTrashTypesQuery,
} from '@/api';

export function useTrash() {
  const types = useTrashTypesQuery();
  const [chosen, setChosen] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const type = chosen ?? types.data?.[0]?.type ?? '';
  const items = useTrashItemsQuery(type, page);
  const restore = useRestoreTrashItemMutation();

  return {
    types: types.data ?? [],
    type,
    setType: (next: string) => {
      setChosen(next);
      setPage(1);
    },
    page,
    setPage,
    result: type ? items.data : undefined,
    isLoading: types.isPending || (Boolean(type) && items.isPending),
    hasError: types.isError || items.isError,
    restoringId: restore.isPending ? (restore.variables?.id ?? null) : null,
    restoreError: restore.error?.message,
    restoredTitle: restore.isSuccess ? restore.variables?.title : undefined,
    restore: (item: { type: string; id: string; title: string }) =>
      restore.mutate(item),
  };
}
