'use client';

import {
  useDeleteTicketMutation,
  useTicketActionMutation,
  useTicketQuery,
  type TicketStatus,
} from '@/api';
import { useSession } from '@/shared/hooks/auth/useSession';
import { mutationState } from '@/shared/hooks/mutation-state';

import { NEXT_STATUSES } from '../constants/tickets-text';

export function useTicketDetail(id: string) {
  const session = useSession();
  const ticket = useTicketQuery(id);
  const action = useTicketActionMutation();
  const remove = useDeleteTicketMutation();
  const data = ticket.data;
  const myId = session.profile?.userId;
  const isClosed = data?.status === 'closed';
  const run = (
    name: 'assign' | 'status' | 'escalate' | 'messages' | 'rating',
    body: Record<string, unknown>,
    onDone?: () => void
  ) => action.mutate({ id, action: name, body }, { onSuccess: onDone });

  return {
    ticket: data,
    isLoading: ticket.isPending,
    hasError: ticket.isError,
    isClosed,
    canDelete: session.isManager,
    remove: mutationState(remove),
    isBusy: action.isPending,
    actionError: action.error?.message,
    nextStatuses: data ? NEXT_STATUSES[data.status] : [],
    canTake: Boolean(data && !isClosed && data.assigneeUserId !== myId),
    canRelease: Boolean(
      data && !isClosed && session.isManager && data.assigneeUserId
    ),
    canRate: data?.status === 'resolved' || data?.status === 'closed',
    take: () => run('assign', { assigneeUserId: myId }),
    release: () => run('assign', { assigneeUserId: null }),
    changeStatus: (status: TicketStatus) => run('status', { status }),
    escalate: (note: string, onDone: () => void) =>
      run('escalate', { note: note.trim() || undefined }, onDone),
    addMessage: (body: string, isInternal: boolean, onDone: () => void) =>
      run('messages', { body: body.trim(), isInternal }, onDone),
    rate: (
      input: { score: number; comment: string; reason: string },
      onDone: () => void
    ) =>
      run(
        'rating',
        {
          score: input.score,
          comment: input.comment.trim() || undefined,
          dissatisfactionReason: input.reason.trim() || undefined,
        },
        onDone
      ),
  };
}

export type TicketDetailState = ReturnType<typeof useTicketDetail>;
