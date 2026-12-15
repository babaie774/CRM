'use client';

import { useState } from 'react';

import {
  useProductsQuery,
  useRemoveProductMutation,
  useSaveProductMutation,
} from '@/api';
import { useSession } from '@/shared/hooks/auth/useSession';
import { mutationState } from '@/shared/hooks/mutation-state';

export type ActiveFilter = 'active' | 'inactive' | 'all';

const ACTIVE_VALUE: Record<ActiveFilter, boolean | undefined> = {
  active: true,
  inactive: false,
  all: undefined,
};

export function useProductsPage() {
  const session = useSession();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [active, setActive] = useState<ActiveFilter>('active');
  const list = useProductsQuery({
    page,
    search: search.trim() || undefined,
    isActive: ACTIVE_VALUE[active],
  });
  return {
    products: list.data?.items ?? [],
    total: list.data?.total ?? 0,
    page,
    setPage,
    search,
    setSearch: (value: string) => {
      setSearch(value);
      setPage(1);
    },
    active,
    setActive: (value: ActiveFilter) => {
      setActive(value);
      setPage(1);
    },
    isLoading: list.isPending,
    hasError: list.isError,
    canEdit: session.isManager,
    save: mutationState(useSaveProductMutation()),
    remove: mutationState(useRemoveProductMutation()),
  };
}
