import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiPage, apiSend } from '../http/request';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

export interface ApiKey {
  id: string;
  name: string;
  displayPrefix: string;
  canWrite: boolean;
  /** Sections the key may use; null = every section. */
  sections: string[] | null;
  /** Read-only key that ends after 7 days, for trying the API (16.15). */
  isTest: boolean;
  expiresAt: string | null;
  lastUsedAt: string | null;
  revokedAt: string | null;
  createdAt: string;
}

export interface Webhook {
  id: string;
  url: string;
  description: string | null;
  events: string[];
  isActive: boolean;
  secretHint: string;
  createdAt: string;
}

export type WebhookDeliveryStatus =
  'pending' | 'sending' | 'succeeded' | 'failed';

export interface WebhookDelivery {
  id: string;
  event: string;
  status: WebhookDeliveryStatus;
  attempts: number;
  nextAttemptAt: string;
  responseStatus: number | null;
  lastError: string | null;
  deliveredAt: string | null;
  createdAt: string;
}

export interface SaveWebhookInput {
  url: string;
  description?: string;
  events: string[];
  isActive: boolean;
}

export interface CreateApiKeyInput {
  name: string;
  canWrite: boolean;
  sections?: string[];
  isTest?: boolean;
}

/** Sections an API key can be limited to (backend AccessSection). */
export const API_KEY_SECTIONS = [
  'contacts',
  'leads',
  'deals',
  'invoices',
  'orders',
  'tasks',
  'tickets',
  'activities',
  'appointments',
  'products',
  'calls',
  'campaigns',
  'reports',
] as const;

export const INTEGRATIONS_AREA = 'integrations';
const PAGE_LIMIT = 20;

export const useApiKeysQuery = () =>
  useTenantQuery([INTEGRATIONS_AREA, 'keys'], () =>
    apiGet<ApiKey[]>('/api-keys')
  );

/** The full key is in the answer once and never again. */
export const useCreateApiKeyMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateApiKeyInput) =>
      apiSend<ApiKey & { key: string }>('POST', '/api-keys', input),
    onSuccess: () => invalidateAreas(client, [INTEGRATIONS_AREA]),
  });
};

export const useRevokeApiKeyMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiSend<ApiKey>('POST', `/api-keys/${id}/revoke`),
    onSuccess: () => invalidateAreas(client, [INTEGRATIONS_AREA]),
  });
};

export const useWebhooksQuery = () =>
  useTenantQuery([INTEGRATIONS_AREA, 'webhooks'], () =>
    apiGet<Webhook[]>('/webhooks')
  );

export const useWebhookEventsQuery = () =>
  useTenantQuery([INTEGRATIONS_AREA, 'events'], () =>
    apiGet<{ events: string[] }>('/webhooks/events')
  );

export const useWebhookDeliveriesQuery = (id: string, page: number) =>
  useTenantQuery([INTEGRATIONS_AREA, 'deliveries', id, page], () =>
    apiPage<WebhookDelivery>(`/webhooks/${id}/deliveries`, {
      page,
      limit: PAGE_LIMIT,
    })
  );

/** A new endpoint answers with its signing secret, shown once. */
export const useSaveWebhookMutation = (id?: string) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: SaveWebhookInput) =>
      id
        ? apiSend<Webhook & { secret?: string }>(
            'PUT',
            `/webhooks/${id}`,
            input
          )
        : apiSend<Webhook & { secret?: string }>('POST', '/webhooks', input),
    onSuccess: () => invalidateAreas(client, [INTEGRATIONS_AREA]),
  });
};

export type WebhookAction = 'test' | 'rotate-secret' | 'delete' | 'redeliver';

const runWebhookAction = (input: {
  id: string;
  action: WebhookAction;
}): Promise<{ secret?: string } | null> => {
  if (input.action === 'delete')
    return apiSend<null>('DELETE', `/webhooks/${input.id}`);
  if (input.action === 'redeliver')
    return apiSend<null>('POST', `/webhooks/deliveries/${input.id}/redeliver`);
  return apiSend<{ secret?: string }>(
    'POST',
    `/webhooks/${input.id}/${input.action}`
  );
};

/** rotate-secret answers with the new secret, shown once. */
export const useWebhookActionMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: runWebhookAction,
    onSuccess: () => invalidateAreas(client, [INTEGRATIONS_AREA]),
  });
};
