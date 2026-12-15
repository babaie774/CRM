import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiPage, apiSend } from '../http/request';
import {
  usePlatformMutation,
  usePlatformQuery,
} from '../shared/platform-query';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

export type SupportThreadStatus = 'open' | 'answered' | 'closed';
export type SupportSide = 'customer' | 'vendor';

export interface SupportThread {
  id: string;
  subject: string;
  status: SupportThreadStatus;
  isUnread: boolean;
  lastMessageAt: string;
  createdAt: string;
  userName: string | null;
  /** Vendor views only. */
  tenantName: string | null;
}

export interface SupportMessage {
  id: string;
  side: SupportSide;
  body: string;
  pagePath: string | null;
  appVersion: string | null;
  createdAt: string;
}

export interface SupportThreadDetail extends SupportThread {
  messages: SupportMessage[];
}

export interface SupportMessageInput {
  body: string;
  pagePath?: string;
  appVersion?: string;
}

export interface OpenSupportThreadInput extends SupportMessageInput {
  subject: string;
}

const SUPPORT_CHAT_AREA = 'support-chat';
const UNREAD_REFRESH_MS = 60_000;
const DESK_PAGE_LIMIT = 20;

/** The user's own conversations with the vendor's support (29.07). */
export const useSupportThreadsQuery = (isEnabled = true) =>
  useTenantQuery(
    [SUPPORT_CHAT_AREA, 'threads'],
    () => apiGet<SupportThread[]>('/support-chat/threads'),
    { isEnabled }
  );

export const useSupportUnreadQuery = (isEnabled = true) =>
  useTenantQuery(
    [SUPPORT_CHAT_AREA, 'unread'],
    () => apiGet<{ count: number }>('/support-chat/unread'),
    { isEnabled, refetchInterval: UNREAD_REFRESH_MS }
  );

export const useSupportThreadQuery = (id: string | null) =>
  useTenantQuery(
    [SUPPORT_CHAT_AREA, 'thread', id],
    () => apiGet<SupportThreadDetail>(`/support-chat/threads/${id ?? ''}`),
    { isEnabled: Boolean(id) }
  );

export const useOpenSupportThreadMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: OpenSupportThreadInput) =>
      apiSend<SupportThreadDetail>('POST', '/support-chat/threads', input),
    onSuccess: () => invalidateAreas(client, [SUPPORT_CHAT_AREA]),
  });
};

export const useSupportReplyMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: SupportMessageInput & { id: string }) =>
      apiSend<SupportThreadDetail>(
        'POST',
        `/support-chat/threads/${input.id}/messages`,
        {
          body: input.body,
          pagePath: input.pagePath,
          appVersion: input.appVersion,
        }
      ),
    onSuccess: () => invalidateAreas(client, [SUPPORT_CHAT_AREA]),
  });
};

/** The vendor's support desk: every business's conversations (29.07). */
export const useDeskThreadsQuery = (filter: {
  status: SupportThreadStatus | '';
  page: number;
}) =>
  usePlatformQuery(['support-chat', filter], () =>
    apiPage<SupportThread>('/vendor/support-chat', {
      status: filter.status || undefined,
      page: filter.page,
      limit: DESK_PAGE_LIMIT,
    })
  );

export const useDeskThreadQuery = (id: string) =>
  usePlatformQuery(['support-chat', 'thread', id], () =>
    apiGet<SupportThreadDetail>(`/vendor/support-chat/${id}`)
  );

export const useDeskReplyMutation = () =>
  usePlatformMutation((input: { id: string; body: string }) =>
    apiSend<SupportThreadDetail>(
      'POST',
      `/vendor/support-chat/${input.id}/messages`,
      { body: input.body }
    )
  );

export const useDeskCloseMutation = () =>
  usePlatformMutation((id: string) =>
    apiSend<SupportThreadDetail>('POST', `/vendor/support-chat/${id}/close`)
  );
