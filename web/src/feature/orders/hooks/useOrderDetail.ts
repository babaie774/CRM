'use client';

import {
  useChangeOrderStatusMutation,
  useInvoiceOrderMutation,
  useOrderQuery,
  type OrderStatus,
} from '@/api';

export function useOrderDetail(id: string) {
  const order = useOrderQuery(id);
  const status = useChangeOrderStatusMutation(id);
  const invoice = useInvoiceOrderMutation(id);
  return {
    order: order.data,
    isLoading: order.isPending,
    hasError: order.isError,
    isBusy: status.isPending || invoice.isPending,
    actionError: status.error?.message ?? invoice.error?.message,
    changeStatus: (next: OrderStatus, reason?: string, onDone?: () => void) =>
      status.mutate({ status: next, reason }, { onSuccess: onDone }),
    makeInvoice: () => invoice.mutate(),
  };
}
