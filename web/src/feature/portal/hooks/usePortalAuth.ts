'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';

import {
  useAcceptPortalInviteMutation,
  useConfirmPortalResetMutation,
  usePortalLoginMutation,
  useRequestPortalResetMutation,
} from '@/api';

import { PORTAL_PATHS } from '../constants/portal-text';

const TENANT_PARAM = 'tenant';
const TOKEN_PARAM = 'token';

export function usePortalLogin() {
  const router = useRouter();
  const login = usePortalLoginMutation();
  return {
    defaultTenant: useSearchParams().get(TENANT_PARAM) ?? '',
    isSubmitting: login.isPending,
    error: login.error?.message,
    submit: (input: { tenantSlug: string; phone: string; password: string }) =>
      login.mutate(
        { ...input, tenantSlug: input.tenantSlug.trim() },
        { onSuccess: () => router.replace(PORTAL_PATHS.HOME) }
      ),
  };
}

export function usePortalInvite() {
  const router = useRouter();
  const accept = useAcceptPortalInviteMutation();
  const token = useSearchParams().get(TOKEN_PARAM) ?? '';
  return {
    hasToken: token.length > 0,
    isSubmitting: accept.isPending,
    error: accept.error?.message,
    submit: (password: string) =>
      accept.mutate(
        { token, password },
        { onSuccess: () => router.replace(PORTAL_PATHS.HOME) }
      ),
  };
}

export function usePortalReset() {
  const request = useRequestPortalResetMutation();
  const confirm = useConfirmPortalResetMutation();
  const [isCodeSent, setIsCodeSent] = useState(false);
  return {
    defaultTenant: useSearchParams().get(TENANT_PARAM) ?? '',
    isCodeSent,
    isDone: confirm.isSuccess,
    isSending: request.isPending,
    isConfirming: confirm.isPending,
    error: request.error?.message ?? confirm.error?.message,
    sendCode: (tenantSlug: string, phone: string) =>
      request.mutate(
        { tenantSlug: tenantSlug.trim(), phone },
        { onSuccess: () => setIsCodeSent(true) }
      ),
    confirm: (input: {
      tenantSlug: string;
      phone: string;
      code: string;
      password: string;
    }) => confirm.mutate({ ...input, tenantSlug: input.tenantSlug.trim() }),
  };
}
