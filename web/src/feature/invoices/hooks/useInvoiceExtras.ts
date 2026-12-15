'use client';

import {
  useDeletePaymentMutation,
  useInvoiceInstallmentsQuery,
  useInvoicePaymentsQuery,
  usePlanInstallmentsMutation,
  useQuoteStatusMutation,
  useReviseQuoteMutation,
} from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';
import { useSession } from '@/shared/hooks/auth/useSession';

/** Quote versions and decisions, installments and the payments of one invoice. */
export function useInvoiceExtras(id: string) {
  const session = useSession();
  const installments = useInvoiceInstallmentsQuery(id);
  const payments = useInvoicePaymentsQuery(id);
  return {
    isManager: session.isManager,
    installments: installments.data ?? [],
    payments: payments.data ?? [],
    plan: mutationState(usePlanInstallmentsMutation()),
    revise: mutationState(useReviseQuoteMutation()),
    decide: mutationState(useQuoteStatusMutation()),
    removePayment: mutationState(useDeletePaymentMutation()),
  };
}
