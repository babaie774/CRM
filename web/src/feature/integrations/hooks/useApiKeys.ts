'use client';

import { useState } from 'react';

import {
  API_KEY_SECTIONS,
  useApiKeysQuery,
  useCreateApiKeyMutation,
  useRevokeApiKeyMutation,
} from '@/api';

import type { CreateApiKeyInput } from './types';

export function useApiKeys() {
  const list = useApiKeysQuery();
  const create = useCreateApiKeyMutation();
  const revoke = useRevokeApiKeyMutation();
  const [createdKey, setCreatedKey] = useState<string | null>(null);
  return {
    keys: list.data ?? [],
    isLoading: list.isPending,
    hasError: list.isError,
    createdKey,
    clearCreatedKey: () => setCreatedKey(null),
    isCreating: create.isPending,
    createError: create.error?.message,
    sections: API_KEY_SECTIONS,
    create: (input: CreateApiKeyInput) =>
      create.mutate(input, { onSuccess: key => setCreatedKey(key.key) }),
    revokeError: revoke.error?.message,
    revokingId: revoke.isPending ? revoke.variables : undefined,
    revoke: (id: string) => revoke.mutate(id),
  };
}
