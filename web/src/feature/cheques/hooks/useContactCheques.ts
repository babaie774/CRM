'use client';

import { useChequesQuery } from '@/api';
import { useSession } from '@/shared/hooks/auth/useSession';

/** The cheques tied to one contact; only managers see cheques (18.19). */
export function useContactCheques(contactId: string) {
  const session = useSession();
  const isOn = session.isManager;
  const list = useChequesQuery({ contactId, page: 1 }, isOn);
  return {
    isOn,
    items: list.data?.items ?? [],
    total: list.data?.total ?? 0,
    isLoading: isOn && list.isPending,
  };
}
