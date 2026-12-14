'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import {
  ApiError,
  usePortalAnswerJobMutation,
  usePortalDeliveryQuery,
  usePortalSendItemMutation,
} from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';

import { PORTAL_SERVICES_PATHS } from '../constants/portal-services-text';

const UNAUTHORIZED = 401;

export function usePortalServices() {
  const router = useRouter();
  const query = usePortalDeliveryQuery();
  const answer = usePortalAnswerJobMutation();
  const send = usePortalSendItemMutation();
  const isSignedOut =
    query.error instanceof ApiError && query.error.status === UNAUTHORIZED;

  useEffect(() => {
    if (isSignedOut) router.replace(PORTAL_SERVICES_PATHS.LOGIN);
  }, [isSignedOut, router]);

  return {
    data: query.data,
    isLoading: query.isPending || isSignedOut,
    hasError: query.isError && !isSignedOut,
    answer: mutationState(answer),
    send: mutationState(send),
  };
}
