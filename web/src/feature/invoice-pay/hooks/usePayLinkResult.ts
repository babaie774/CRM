'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect } from 'react';

import { useVerifyPayLinkMutation } from '@/api';

/** The gateway returns with Authority and Status; the server checks them. */
export function usePayLinkResult(token: string) {
  const params = useSearchParams();
  const authority = params.get('Authority') ?? '';
  const status = params.get('Status') ?? '';
  const verify = useVerifyPayLinkMutation();
  const { mutate } = verify;

  useEffect(() => {
    mutate({ token, authority, status });
  }, [mutate, token, authority, status]);

  return {
    isChecking: verify.isPending || verify.isIdle,
    link: verify.data ?? null,
    error: verify.error?.message,
  };
}
