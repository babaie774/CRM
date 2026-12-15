'use client';

import {
  useConversationActionMutation,
  useConversationQuery,
  useConversationsQuery,
  useInboxChannelsQuery,
  useSendConversationMutation,
} from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';
import { useSession } from '@/shared/hooks/auth/useSession';
import { useUrlState } from '@/shared/hooks/useUrlState';

import { SCOPE_LABELS, STATUS_LABELS } from '../constants/inbox-text';
import type { ConversationStatus, InboxScope } from './types';

const isScope = (value: string): value is InboxScope => value in SCOPE_LABELS;
const isStatus = (value: string): value is ConversationStatus =>
  value in STATUS_LABELS;

/** The list, its filters and the open conversation all live in the URL. */
export function useInboxPage() {
  const url = useUrlState();
  const session = useSession();
  const scopeParam = url.get('scope', 'mine');
  const scope = isScope(scopeParam) ? scopeParam : 'mine';
  const statusParam = url.get('status');
  const status = isStatus(statusParam) ? statusParam : undefined;
  const channelId = url.get('channel');
  const search = url.get('q');
  const page = Number(url.get('page', '1')) || 1;
  const openId = url.get('id');
  const list = useConversationsQuery({
    scope,
    status,
    channelId: channelId || undefined,
    search,
    page,
  });
  const channels = useInboxChannelsQuery(session.isManager);
  return {
    scope,
    status: status ?? '',
    channelId,
    search,
    page,
    openId,
    result: list.data,
    isLoading: list.isPending,
    hasError: list.isError,
    canSeeAll: session.isManager,
    canEditChannels: session.isManager,
    channels: channels.data ?? [],
    setScope: (value: string) => url.set({ scope: value, page: undefined }),
    setStatus: (value: string) =>
      url.set({ status: value || undefined, page: undefined }),
    setChannel: (value: string) =>
      url.set({ channel: value || undefined, page: undefined }),
    setSearch: (value: string) =>
      url.set({ q: value || undefined, page: undefined }),
    setPage: (value: number) => url.set({ page: value }),
    open: (id: string) => url.set({ id }),
    closePane: () => url.set({ id: undefined }),
  };
}

export function useConversation(id: string) {
  const query = useConversationQuery(id);
  const send = useSendConversationMutation();
  const action = useConversationActionMutation();
  const session = useSession();
  return {
    detail: query.data,
    isLoading: query.isPending,
    hasError: query.isError,
    myId: session.profile?.userId ?? '',
    send: mutationState(send),
    action: mutationState(action),
  };
}

export function useContactConversations(contactId: string) {
  const list = useConversationsQuery({ contactId, page: 1 });
  return {
    items: list.data?.items ?? [],
    isLoading: list.isPending,
    hasError: list.isError,
  };
}
