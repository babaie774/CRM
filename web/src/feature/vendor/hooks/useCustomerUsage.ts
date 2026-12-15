'use client';

import { useState } from 'react';

import {
  useCustomerUsageQuery,
  useSetSuccessOwnerMutation,
  useStaffQuery,
} from '@/api';

/** Real use, health score and success owner of one customer (29.05). */
export function useCustomerUsage(tenantId: string) {
  const usage = useCustomerUsageQuery(tenantId);
  const staff = useStaffQuery();
  const save = useSetSuccessOwnerMutation();
  const [ownerId, setOwnerId] = useState<string | null>(null);
  const current = ownerId ?? usage.data?.successOwnerId ?? '';
  return {
    usage: usage.data ?? null,
    isLoading: usage.isPending,
    hasError: usage.isError,
    staff: staff.data ?? [],
    ownerId: current,
    setOwnerId,
    isSaving: save.isPending,
    saveError: save.error?.message,
    saveOwner: () =>
      save.mutate(
        { tenantId, userId: current || null },
        {
          onSuccess: () => setOwnerId(null),
        }
      ),
  };
}
