'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import {
  useEnterSupportAccessMutation,
  useStaffSupportAccessQuery,
} from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';
import { useUrlState } from '@/shared/hooks/useUrlState';

import { VENDOR_PATHS } from '../constants/vendor-text';

export function useVendorSupport() {
  const router = useRouter();
  const url = useUrlState();
  const page = Number(url.get('page', '1')) || 1;
  const list = useStaffSupportAccessQuery(page);
  const enter = useEnterSupportAccessMutation();
  const state = mutationState(enter);
  /** Read once per visit: an approval that runs out meanwhile fails on the server. */
  const [openedAt] = useState(() => Date.now());
  return {
    rows: (list.data?.items ?? []).map(row => ({
      ...row,
      canEnter:
        row.status === 'approved' &&
        row.expiresAt !== null &&
        new Date(row.expiresAt).getTime() > openedAt,
    })),
    total: list.data?.total ?? 0,
    limit: list.data?.limit ?? 0,
    page,
    setPage: (next: number) => url.set({ page: next }),
    isLoading: list.isPending,
    hasError: list.isError,
    enter: {
      ...state,
      run: (id: string) =>
        state.run(id, () => router.replace(VENDOR_PATHS.panel)),
    },
  };
}
