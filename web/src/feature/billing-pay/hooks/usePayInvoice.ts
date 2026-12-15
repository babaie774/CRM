'use client';

import { usePublicInvoiceQuery, useStartPaymentMutation } from '@/api';

export function usePayInvoice(token: string) {
  const invoice = usePublicInvoiceQuery(token);
  const start = useStartPaymentMutation();
  return {
    invoice: invoice.data ?? null,
    isLoading: invoice.isPending,
    hasError: invoice.isError,
    isStarting: start.isPending || start.isSuccess,
    startError: start.error?.message,
    pay: () =>
      start.mutate(token, {
        onSuccess: result => window.location.assign(result.redirectUrl),
      }),
  };
}
