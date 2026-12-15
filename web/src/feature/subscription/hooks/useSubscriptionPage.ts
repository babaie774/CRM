'use client';

import { useRouter } from 'next/navigation';

import {
  useAutoRenewMutation,
  useRequestPlanInvoiceMutation,
  useSubscriptionQuery,
  type BillingPeriod,
} from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';
import { useSession } from '@/shared/hooks/auth/useSession';

import { PAY_PATH } from '../constants/subscription-text';

export function useSubscriptionPage() {
  const router = useRouter();
  const session = useSession();
  const overview = useSubscriptionQuery();
  const buy = useRequestPlanInvoiceMutation();
  const autoRenew = useAutoRenewMutation();
  return {
    overview: overview.data ?? null,
    isLoading: overview.isPending,
    hasError: overview.isError,
    isOwner: session.isOwner,
    buy: {
      ...mutationState(buy),
      start: (planId: string, period: BillingPeriod) =>
        buy.mutate(
          { planId, period },
          { onSuccess: invoice => router.push(PAY_PATH(invoice.payToken)) }
        ),
    },
    autoRenew: mutationState(autoRenew),
  };
}
