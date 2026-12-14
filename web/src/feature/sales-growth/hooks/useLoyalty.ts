'use client';

import {
  useAdjustLoyaltyMutation,
  useLoyaltyAccountQuery,
  useLoyaltyTopQuery,
} from '@/api';
import { useSession } from '@/shared/hooks/auth/useSession';
import { useContactOptions } from '@/shared/hooks/useContactOptions';

export function useLoyalty() {
  const session = useSession();
  const contact = useContactOptions();
  const contactId = contact.selected?.value ?? '';
  const top = useLoyaltyTopQuery(session.isManager);
  const account = useLoyaltyAccountQuery(contactId);
  const adjust = useAdjustLoyaltyMutation();

  return {
    isManager: session.isManager,
    top: top.data ?? [],
    isTopLoading: session.isManager && top.isPending,
    contact,
    account: account.data ?? null,
    isAccountLoading: Boolean(contactId) && account.isPending,
    isAdjusting: adjust.isPending,
    adjustError: adjust.error?.message,
    adjust: (points: number, note: string, onDone: () => void) =>
      adjust.mutate({ contactId, points, note }, { onSuccess: onDone }),
    pick: (id: string, name: string) =>
      contact.setSelected({ value: id, label: name }),
  };
}
