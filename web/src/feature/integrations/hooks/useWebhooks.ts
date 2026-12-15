'use client';

import { useState } from 'react';

import {
  useSaveWebhookMutation,
  useWebhookActionMutation,
  useWebhookDeliveriesQuery,
  useWebhookEventsQuery,
  useWebhooksQuery,
  type SaveWebhookInput,
  type WebhookAction,
} from '@/api';

export function useWebhooks() {
  const list = useWebhooksQuery();
  const events = useWebhookEventsQuery();
  const action = useWebhookActionMutation();
  const [secret, setSecret] = useState<string | null>(null);
  return {
    webhooks: list.data ?? [],
    events: events.data?.events ?? [],
    isLoading: list.isPending,
    hasError: list.isError,
    secret,
    showSecret: setSecret,
    clearSecret: () => setSecret(null),
    actionError: action.error?.message,
    isActing: action.isPending,
    act: (id: string, kind: WebhookAction) =>
      action.mutate(
        { id, action: kind },
        { onSuccess: result => result?.secret && setSecret(result.secret) }
      ),
  };
}

export function useWebhookForm(id: string | undefined) {
  const save = useSaveWebhookMutation(id);
  return {
    isSaving: save.isPending,
    error: save.error?.message,
    save: (input: SaveWebhookInput, onDone: (secret: string | null) => void) =>
      save.mutate(input, {
        onSuccess: result => onDone(result.secret ?? null),
      }),
  };
}

export function useWebhookDeliveries(id: string) {
  const [page, setPage] = useState(1);
  const query = useWebhookDeliveriesQuery(id, page);
  return {
    page,
    setPage,
    result: query.data,
    isLoading: query.isPending,
    hasError: query.isError,
  };
}
