'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import {
  useContactListQuery,
  useCreateDealMutation,
  useDealBoardQuery,
  useDealOrderMutation,
  useLoseDealMutation,
  useMoveDealMutation,
  useWinDealMutation,
} from '@/api';
import type { SelectOption } from '@/shared/components/base/Field';
import { useSession } from '@/shared/hooks/auth/useSession';
import { useUrlState } from '@/shared/hooks/useUrlState';
import { tomansToRials } from '@/shared/utils/format';

export function usePipeline() {
  const session = useSession();
  const board = useDealBoardQuery();
  const move = useMoveDealMutation();
  const win = useWinDealMutation();
  const lose = useLoseDealMutation();
  const create = useCreateDealMutation();
  const order = useDealOrderMutation();
  const router = useRouter();
  const url = useUrlState();
  const [wonDeal, setWonDeal] = useState<{ id: string; title: string } | null>(
    null
  );
  const [isNeedsActionOnly, setNeedsActionOnly] = useState(false);
  const [contactSearch, setContactSearch] = useState('');
  const [contact, setContact] = useState<SelectOption | null>(null);
  const contacts = useContactListQuery({
    search: contactSearch || undefined,
    page: 1,
  });

  const columns = (board.data?.columns ?? []).map(column => ({
    ...column,
    deals: isNeedsActionOnly
      ? column.deals.filter(deal => deal.isStale)
      : column.deals,
  }));

  return {
    hasPackage: session.hasPackage('marketing'),
    isSessionLoading: session.isLoading,
    pipelineName: board.data?.pipelineName ?? '',
    columns,
    isLoading: board.isPending,
    hasError: board.isError,
    isNeedsActionOnly,
    setNeedsActionOnly,
    actionError: (move.error ?? win.error ?? lose.error ?? order.error)
      ?.message,
    focusedDealId: url.get('deal'),
    wonDeal,
    dismissWon: () => setWonDeal(null),
    isOrdering: order.isPending,
    createOrder: (id: string) =>
      order.mutate(id, {
        onSuccess: created => router.push(`/orders/${created.id}`),
      }),
    busyDealId:
      (move.isPending && move.variables?.id) ||
      (win.isPending && win.variables) ||
      undefined,
    moveDeal: (id: string, stageId: string) => move.mutate({ id, stageId }),
    winDeal: (id: string, title: string) =>
      win.mutate(id, { onSuccess: () => setWonDeal({ id, title }) }),
    isLosing: lose.isPending,
    loseDeal: (id: string, reason: string, onDone: () => void) =>
      lose.mutate({ id, reason }, { onSuccess: onDone }),
    contactOptions: (contacts.data?.items ?? []).map(item => ({
      value: item.id,
      label: item.name,
    })),
    contact,
    setContact,
    setContactSearch,
    isCreating: create.isPending,
    createError: create.error?.message,
    createDeal: (
      input: { title: string; valueTomans: string; closeDate: string },
      onDone: () => void
    ) => {
      if (!contact) return;
      const tomans = Number(input.valueTomans.replace(/[^\d]/g, ''));
      create.mutate(
        {
          title: input.title.trim(),
          contactId: contact.value,
          value: tomans ? tomansToRials(tomans) : undefined,
          expectedCloseDate: input.closeDate || undefined,
        },
        { onSuccess: onDone }
      );
    },
  };
}
