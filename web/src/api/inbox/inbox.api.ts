import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiPage, apiSend } from '../http/request';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

export type ChannelKind =
  'website' | 'telegram' | 'bale' | 'eitaa' | 'rubika' | 'whatsapp';
export type ConversationStatus = 'bot' | 'open' | 'closed';
export type MessageDirection = 'in' | 'out' | 'note' | 'bot';
export type BotField = 'name' | 'phone' | 'need';
export type InboxScope = 'mine' | 'queue' | 'all';
export type ChannelSecret =
  'botToken' | 'phoneNumberId' | 'accessToken' | 'verifyToken';

export interface InboxChannelInfo {
  id: string;
  name: string;
  kind: ChannelKind;
  token: string;
  isActive: boolean;
  isBotEnabled: boolean;
  greeting: string | null;
  handoffText: string | null;
  botQuestions: { field: BotField; prompt: string }[];
  memberIds: string[];
  savedSecrets: ChannelSecret[];
  missingSecrets: ChannelSecret[];
}

export type SaveInboxChannelInput = Omit<
  InboxChannelInfo,
  'id' | 'token' | 'savedSecrets' | 'missingSecrets'
> & { credentials?: Partial<Record<ChannelSecret, string>> };

export interface ConversationItem {
  id: string;
  channelId: string;
  channelName: string;
  channelKind: ChannelKind;
  visitorName: string | null;
  visitorPhone: string | null;
  contactId: string | null;
  contactName: string | null;
  leadId: string | null;
  ownerUserId: string | null;
  ownerName: string | null;
  status: ConversationStatus;
  lastMessageAt: string;
  lastPreview: string;
  unreadCount: number;
}

export interface ConversationMessageItem {
  id: string;
  direction: MessageDirection;
  body: string;
  authorName: string | null;
  status: 'received' | 'sent' | 'failed';
  error: string | null;
  createdAt: string;
}

export interface ConversationEventItem {
  id: string;
  kind:
    | 'created'
    | 'handoff'
    | 'assigned'
    | 'transferred'
    | 'closed'
    | 'reopened'
    | 'linked';
  actorName: string | null;
  fromName: string | null;
  toName: string | null;
  note: string | null;
  createdAt: string;
}

export interface ConversationDetail extends ConversationItem {
  messages: ConversationMessageItem[];
  events: ConversationEventItem[];
  canReply: boolean;
}

export interface VisitorChat {
  channelName: string;
  greeting: string | null;
  messages: { id: string; isMine: boolean; body: string; createdAt: string }[];
}

const INBOX_AREA = 'inbox';
const PAGE_LIMIT = 30;
/** The inbox refreshes itself while it is open. */
const INBOX_POLL_MS = 10_000;
const VISITOR_POLL_MS = 5_000;

const useInboxMutation = <TInput, TResult>(
  send: (input: TInput) => Promise<TResult>
) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: send,
    onSuccess: () => invalidateAreas(client, [INBOX_AREA]),
  });
};

export const useInboxChannelsQuery = (isEnabled = true) =>
  useTenantQuery(
    [INBOX_AREA, 'channels'],
    () => apiGet<InboxChannelInfo[]>('/inbox/channels'),
    { isEnabled }
  );

export const useSaveInboxChannelMutation = () =>
  useInboxMutation((input: { id?: string; body: SaveInboxChannelInput }) =>
    input.id
      ? apiSend<InboxChannelInfo>(
          'PUT',
          `/inbox/channels/${input.id}`,
          input.body
        )
      : apiSend<InboxChannelInfo>('POST', '/inbox/channels', input.body)
  );

export const useConversationsQuery = (filter: {
  scope?: InboxScope;
  status?: ConversationStatus;
  channelId?: string;
  contactId?: string;
  search?: string;
  page: number;
}) =>
  useTenantQuery(
    [INBOX_AREA, 'list', filter],
    () =>
      apiPage<ConversationItem>('/inbox/conversations', {
        ...filter,
        search: filter.search || undefined,
        limit: PAGE_LIMIT,
      }),
    { refetchInterval: INBOX_POLL_MS }
  );

export const useConversationQuery = (id: string) =>
  useTenantQuery(
    [INBOX_AREA, 'one', id],
    () => apiGet<ConversationDetail>(`/inbox/conversations/${id}`),
    { isEnabled: Boolean(id), refetchInterval: INBOX_POLL_MS }
  );

export const useSendConversationMutation = () =>
  useInboxMutation((input: { id: string; body: string; isNote: boolean }) =>
    apiSend<ConversationDetail>(
      'POST',
      `/inbox/conversations/${input.id}/messages`,
      {
        body: input.body,
        isNote: input.isNote,
      }
    )
  );

export const useConversationActionMutation = () =>
  useInboxMutation(
    (input: {
      id: string;
      action: 'claim' | 'close' | 'reopen' | 'transfer' | 'link';
      userId?: string;
      note?: string;
      contactId?: string;
    }) =>
      apiSend<ConversationDetail>(
        'POST',
        `/inbox/conversations/${input.id}/${input.action}`,
        input.action === 'transfer'
          ? { userId: input.userId, note: input.note }
          : input.action === 'link'
            ? { contactId: input.contactId }
            : undefined
      )
  );

/* the website chat box; no session, the token is the address */

export const useVisitorChatQuery = (token: string, visitorId: string) =>
  useQuery({
    queryKey: ['web-chat', token, visitorId],
    queryFn: () =>
      apiGet<VisitorChat>(`/public/inbox/${token}/chat/${visitorId}`),
    enabled: Boolean(visitorId),
    retry: false,
    refetchInterval: VISITOR_POLL_MS,
  });

export const useVisitorSendMutation = (token: string) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: { visitorId: string; text: string }) =>
      apiSend<VisitorChat>('POST', `/public/inbox/${token}/chat`, input),
    onSuccess: (data, input) =>
      client.setQueryData(['web-chat', token, input.visitorId], data),
  });
};
