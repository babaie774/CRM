'use client';

import { usePublicPayLinkQuery, useStartPayLinkMutation } from '@/api';

export function usePayLink(token: string) {
  const link = usePublicPayLinkQuery(token);
  const start = useStartPayLinkMutation();
  return {
    link: link.data ?? null,
    isLoading: link.isPending,
    hasError: link.isError,
    isStarting: start.isPending || start.isSuccess,
    startError: start.error?.message,
    pay: () =>
      start.mutate(token, {
        onSuccess: result => window.location.assign(result.redirectUrl),
      }),
  };
}
