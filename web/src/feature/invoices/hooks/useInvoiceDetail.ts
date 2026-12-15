'use client';

import {
  useApproveDiscountMutation,
  useCancelInvoiceMutation,
  useConvertQuoteMutation,
  useInvoiceItemsQuery,
  useInvoiceQuery,
  useIssueInvoiceMutation,
  useRecordPaymentMutation,
  type InvoiceStatus,
  type PaymentMethod,
} from '@/api';
import { useSession } from '@/shared/hooks/auth/useSession';
import { tomansToRials } from '@/shared/utils/format';

/** A picked day keeps the current time, so today's receipts sort in order. */
const paidAtOf = (day: string): string => {
  const now = new Date();
  const picked = new Date(`${day}T00:00`);
  picked.setHours(now.getHours(), now.getMinutes(), now.getSeconds());
  return picked.toISOString();
};

const PAYABLE: InvoiceStatus[] = ['issued', 'partially_paid'];
const OPEN_QUOTE: InvoiceStatus[] = ['draft', 'sent', 'accepted'];
const CLOSED: InvoiceStatus[] = ['cancelled', 'converted', 'revised'];

export function useInvoiceDetail(id: string) {
  const session = useSession();
  const invoice = useInvoiceQuery(id);
  const items = useInvoiceItemsQuery(id);
  const issue = useIssueInvoiceMutation();
  const convert = useConvertQuoteMutation();
  const cancel = useCancelInvoiceMutation();
  const pay = useRecordPaymentMutation();
  const approve = useApproveDiscountMutation();
  const data = invoice.data;
  const isQuote = data?.kind === 'quote';

  return {
    invoice: data,
    items: items.data ?? [],
    isLoading: invoice.isPending,
    hasError: invoice.isError,
    canIssue: data?.status === 'draft',
    canConvert: Boolean(data && isQuote && OPEN_QUOTE.includes(data.status)),
    canPay: Boolean(data && !isQuote && PAYABLE.includes(data.status)),
    canCancel: Boolean(
      data &&
      session.isManager &&
      !CLOSED.includes(data.status) &&
      data.paidTotal === 0
    ),
    canApproveDiscount: Boolean(
      data?.needsDiscountApproval && session.isManager
    ),
    isApproving: approve.isPending,
    approveDiscount: () => approve.mutate(id),
    actionError: (issue.error ?? convert.error ?? approve.error)?.message,
    isIssuing: issue.isPending,
    issue: () => issue.mutate(id),
    isConverting: convert.isPending,
    convert: (onDone: (newId: string) => void) =>
      convert.mutate(id, { onSuccess: created => onDone(created.id) }),
    isCancelling: cancel.isPending,
    cancelError: cancel.error?.message,
    cancel: (reason: string, onDone: () => void) =>
      cancel.mutate({ id, reason }, { onSuccess: onDone }),
    isPaying: pay.isPending,
    payError: pay.error?.message,
    pay: (
      input: {
        tomans: number;
        method: PaymentMethod;
        paidOn: string;
        reference: string;
      },
      onDone: () => void
    ) =>
      data &&
      pay.mutate(
        {
          contactId: data.contactId,
          invoiceId: id,
          amount: tomansToRials(input.tomans),
          method: input.method,
          paidAt: paidAtOf(input.paidOn),
          reference: input.reference.trim() || undefined,
        },
        { onSuccess: onDone }
      ),
  };
}
