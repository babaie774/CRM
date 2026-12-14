'use client';

import {
  useCustomerQuery,
  useIssueCustomerInvoiceMutation,
  useRequestSupportAccessMutation,
  useSettleInvoiceMutation,
  useUpdateSubscriptionMutation,
  useVendorPlansQuery,
  useVoidInvoiceMutation,
} from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';

export function useCustomerPage(tenantId: string) {
  const customer = useCustomerQuery(tenantId);
  const plans = useVendorPlansQuery();
  const update = useUpdateSubscriptionMutation();
  const issue = useIssueCustomerInvoiceMutation();
  const settle = useSettleInvoiceMutation();
  const voidInvoice = useVoidInvoiceMutation();
  const support = useRequestSupportAccessMutation();
  return {
    tenantId,
    customer: customer.data ?? null,
    plans: plans.data ?? [],
    isLoading: customer.isPending,
    hasError: customer.isError,
    update: mutationState(update),
    isUpdated: update.isSuccess,
    issue: mutationState(issue),
    settle: mutationState(settle),
    voidInvoice: mutationState(voidInvoice),
    support: mutationState(support),
    isSupportSent: support.isSuccess,
  };
}
