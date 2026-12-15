'use client';

import {
  useDecideSupportAccessMutation,
  useTenantSupportAccessQuery,
} from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';
import { useSession } from '@/shared/hooks/auth/useSession';
import { useUrlState } from '@/shared/hooks/useUrlState';

export function useSupportAccessPage() {
  const url = useUrlState();
  const page = Number(url.get('page', '1')) || 1;
  const list = useTenantSupportAccessQuery(page);
  const decide = useDecideSupportAccessMutation();
  return {
    rows: list.data?.items ?? [],
    total: list.data?.total ?? 0,
    limit: list.data?.limit ?? 0,
    page,
    setPage: (next: number) => url.set({ page: next }),
    isLoading: list.isPending,
    hasError: list.isError,
    isOwner: useSession().isOwner,
    decide: mutationState(decide),
  };
}
