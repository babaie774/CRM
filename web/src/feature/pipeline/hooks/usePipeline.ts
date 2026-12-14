'use client';

import { useState } from 'react';

import {
  useContactListQuery,
  useCreateDealMutation,
  useDealBoardQuery,
  useLoseDealMutation,
  useMoveDealMutation,
  useWinDealMutation,
} from '@/api';
import type { SelectOption } from '@/shared/components/base/Field';
import { useSession } from '@/shared/hooks/auth/useSession';
import { tomansToRials } from '@/shared/utils/format';

export function usePipeline() {
  const session = useSession();
  const board = useDealBoardQuery();
  const move = useMoveDealMutation();
  const win = useWinDealMutation();
  const lose = useLoseDealMutation();
  const create = useCreateDealMutation();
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
    actionError: (move.error ?? win.error ?? lose.error)?.message,
    busyDealId:
      (move.isPending && move.variables?.id) ||
      (win.isPending && win.variables) ||
      undefined,
    moveDeal: (id: string, stageId: string) => move.mutate({ id, stageId }),
    winDeal: (id: string) => win.mutate(id),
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
