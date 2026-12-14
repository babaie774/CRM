'use client';

import { useState } from 'react';

import {
  useApiKeysQuery,
  useCreateApiKeyMutation,
  useRevokeApiKeyMutation,
} from '@/api';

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
    create: (input: { name: string; canWrite: boolean }) =>
      create.mutate(input, { onSuccess: key => setCreatedKey(key.key) }),
    revokeError: revoke.error?.message,
    revokingId: revoke.isPending ? revoke.variables : undefined,
    revoke: (id: string) => revoke.mutate(id),
  };
}
