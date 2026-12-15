import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiPage, apiSend } from '../http/request';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

export type MessageChannel = 'sms' | 'email';
export type MessageStatus =
  'queued' | 'sending' | 'sent' | 'failed' | 'skipped';

export interface MessageTemplate {
  id: string;
  name: string;
  channel: MessageChannel;
  subject: string | null;
  body: string;
  placeholders: string[];
  isActive: boolean;
}

export interface MessageLogEntry {
  id: string;
  channel: MessageChannel;
  recipient: string;
  body: string;
  status: MessageStatus;
  error: string | null;
  contactId: string | null;
  relatedType: string | null;
  createdAt: string;
}

export interface SaveTemplateInput {
  name: string;
  channel: MessageChannel;
  subject?: string;
  body: string;
  isActive: boolean;
}

export interface SendSmsInput {
  contactId?: string;
  phone?: string;
  templateId?: string;
  text?: string;
  variables?: Record<string, string>;
}

export const MESSAGES_AREA = 'messages';
const PAGE_LIMIT = 30;

export const useMessageTemplatesQuery = (channel?: MessageChannel) =>
  useTenantQuery([MESSAGES_AREA, 'templates', channel ?? 'all'], () =>
    apiGet<MessageTemplate[]>('/message-templates', { channel })
  );

export const useMessageLogQuery = (filter: {
  contactId?: string;
  page: number;
}) =>
  useTenantQuery([MESSAGES_AREA, 'log', filter], () =>
    apiPage<MessageLogEntry>('/messages', { ...filter, limit: PAGE_LIMIT })
  );

export const useSaveTemplateMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: SaveTemplateInput & { id?: string }) =>
      input.id
        ? apiSend<MessageTemplate>('PUT', `/message-templates/${input.id}`, {
            ...input,
            id: undefined,
          })
        : apiSend<MessageTemplate>('POST', '/message-templates', input),
    onSuccess: () => invalidateAreas(client, [MESSAGES_AREA]),
  });
};

export const useDeleteTemplateMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiSend<null>('DELETE', `/message-templates/${id}`),
    onSuccess: () => invalidateAreas(client, [MESSAGES_AREA]),
  });
};

/** Resolves to the log row; its status says sent, failed or skipped. */
export const useSendSmsMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: SendSmsInput) =>
      apiSend<MessageLogEntry>('POST', '/messages/sms', input),
    onSuccess: () => invalidateAreas(client, [MESSAGES_AREA]),
  });
};

export interface BulkSmsInput {
  contactIds: string[];
  templateId?: string;
  text?: string;
  variables?: Record<string, string>;
}

/** The worker sends the queue; contacts without a phone or opted out are skipped. */
export const useBulkSmsMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: BulkSmsInput) =>
      apiSend<{ queuedCount: number; skippedCount: number }>(
        'POST',
        '/messages/sms/bulk',
        input
      ),
    onSuccess: () => invalidateAreas(client, [MESSAGES_AREA]),
  });
};
