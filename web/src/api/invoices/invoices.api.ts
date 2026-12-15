import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiPage, apiSend } from '../http/request';
import { sendOrQueue } from '../offline/offline-sync';
import { useOutboxOwner } from '../offline/offline.api';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

export type InvoiceKind = 'quote' | 'invoice';
export type InvoiceStatus =
  | 'draft'
  | 'sent'
  | 'accepted'
  | 'rejected'
  | 'expired'
  | 'converted'
  | 'revised'
  | 'issued'
  | 'partially_paid'
  | 'paid'
  | 'cancelled';
export type PaymentMethod = 'cash' | 'card' | 'transfer' | 'cheque' | 'online';

export interface Invoice {
  id: string;
  kind: InvoiceKind;
  number: number;
  status: InvoiceStatus;
  contactId: string;
  contactName: string | null;
  issueDate: string;
  dueDate: string | null;
  total: number;
  paidTotal: number;
  balance: number;
  isOverdue: boolean;
  notes: string | null;
  /** An expert gave more discount than allowed; a manager must approve (09.04). */
  needsDiscountApproval: boolean;
  discountApprovedBy: string | null;
  serviceContactId: string | null;
  serviceContactName: string | null;
  validUntil: string | null;
  /** Quote versions (09.06): each revision points to the one before. */
  version: number;
  previousVersionId: string | null;
  sourceQuoteId: string | null;
  subtotal: number;
  discountTotal: number;
  taxTotal: number;
  cancelReason: string | null;
  issuedAt: string | null;
  createdAt: string;
}

export interface InvoiceItem {
  id: string;
  productId: string | null;
  unit: string | null;
  description: string;
  quantity: number;
  unitPrice: number;
  discountAmount: number;
  taxRate: number;
  taxAmount: number;
  lineTotal: number;
}

export interface InvoiceInstallment {
  id: string;
  dueDate: string;
  amount: number;
  paidAmount: number;
  isPaid: boolean;
  isOverdue: boolean;
}

export interface InvoiceSummary {
  outstandingAmount: number;
  overdueAmount: number;
  overdueCount: number;
  receivedThisMonthAmount: number;
  openQuoteCount: number;
  openQuoteAmount: number;
}

export interface SaveInvoiceInput {
  kind: InvoiceKind;
  contactId: string;
  issueDate: string;
  dueDate?: string;
  validUntil?: string;
  notes?: string;
  items: {
    productId?: string;
    description: string;
    quantity: number;
    unitPrice: number;
    /** Rials off this line. */
    discountAmount: number;
    taxRate: number;
  }[];
}

export interface PaymentInput {
  contactId: string;
  invoiceId: string;
  amount: number;
  method: PaymentMethod;
  paidAt?: string;
  reference?: string;
  note?: string;
}

export type PaymentDirection = 'receipt' | 'refund';

/** A receipt or refund on its own, shared between invoices (18.07, 18.08). */
export interface NewPaymentInput {
  contactId: string;
  direction: PaymentDirection;
  amount: number;
  method: PaymentMethod;
  paidAt: string;
  reference?: string;
  note?: string;
  allocations: { invoiceId: string; amount: number }[];
}

export interface Payment {
  id: string;
  contactId: string;
  contactName: string | null;
  direction: PaymentDirection;
  amount: number;
  method: PaymentMethod;
  paidAt: string;
  reference: string | null;
  note: string | null;
  allocatedAmount: number;
  unallocatedAmount: number;
  createdAt: string;
}

/** One payment's share of an invoice. */
export interface InvoicePayment {
  allocationId: string;
  paymentId: string;
  amount: number;
  paymentMethod: PaymentMethod | null;
  paymentPaidAt: string | null;
  paymentReference: string | null;
}

/** A contact statement row: invoices as debit, receipts as credit (18.10). */
export interface StatementRow {
  date: string;
  rowType: 'invoice' | 'receipt' | 'refund';
  documentId: string;
  invoiceNumber: number | null;
  debit: number;
  credit: number;
  balance: number;
}

export type QuoteDecision = 'sent' | 'accepted' | 'rejected';

export interface InstallmentPlanInput {
  count: number;
  firstDueDate: string;
  intervalMonths?: number;
}

export const INVOICES_AREA = 'invoices';
const PAGE_LIMIT = 20;

export const useInvoiceListQuery = (
  filter: {
    kind?: InvoiceKind;
    status?: InvoiceStatus;
    contactId?: string;
    isOverdue?: boolean;
    number?: number;
    issuedFrom?: string;
    issuedTo?: string;
    page: number;
  },
  isEnabled = true
) =>
  useTenantQuery(
    [INVOICES_AREA, 'list', filter],
    () => apiPage<Invoice>('/invoices', { ...filter, limit: PAGE_LIMIT }),
    { isEnabled }
  );

export const useInvoiceSummaryQuery = () =>
  useTenantQuery([INVOICES_AREA, 'summary'], () =>
    apiGet<InvoiceSummary>('/invoices/summary')
  );

export const useInvoiceQuery = (id: string) =>
  useTenantQuery([INVOICES_AREA, 'one', id], () =>
    apiGet<Invoice>(`/invoices/${id}`)
  );

export const useInvoiceItemsQuery = (id: string) =>
  useTenantQuery([INVOICES_AREA, 'items', id], () =>
    apiGet<InvoiceItem[]>(`/invoices/${id}/items`)
  );

export const useInvoiceInstallmentsQuery = (id: string) =>
  useTenantQuery([INVOICES_AREA, 'installments', id], () =>
    apiGet<InvoiceInstallment[]>(`/invoices/${id}/installments`)
  );

export const useInvoicePaymentsQuery = (id: string) =>
  useTenantQuery([INVOICES_AREA, 'payments', id], () =>
    apiGet<InvoicePayment[]>(`/invoices/${id}/payments`)
  );

export const usePaymentListQuery = (filter: {
  contactId?: string;
  page: number;
}) =>
  useTenantQuery([INVOICES_AREA, 'payment-list', filter], () =>
    apiPage<Payment>('/payments', { ...filter, limit: PAGE_LIMIT })
  );

export const useStatementQuery = (contactId: string) =>
  useTenantQuery(
    [INVOICES_AREA, 'statement', contactId],
    () => apiGet<StatementRow[]>('/payments/statement', { contactId }),
    { isEnabled: Boolean(contactId) }
  );

const useInvoiceMutation = <T>(run: (input: T) => Promise<Invoice>) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: run,
    onSuccess: () => invalidateAreas(client, [INVOICES_AREA]),
  });
};

export const useCreateInvoiceMutation = () =>
  useInvoiceMutation((input: SaveInvoiceInput) =>
    apiSend<Invoice>('POST', '/invoices', input)
  );

/** Drafts only (09.02). */
export const useUpdateInvoiceMutation = () =>
  useInvoiceMutation((input: SaveInvoiceInput & { id: string }) => {
    const { id, ...body } = input;
    return apiSend<Invoice>('PUT', `/invoices/${id}`, body);
  });

/** A new draft version of an open quote (09.06). */
export const useReviseQuoteMutation = () =>
  useInvoiceMutation((id: string) =>
    apiSend<Invoice>('POST', `/invoices/${id}/revise`)
  );

export const useQuoteStatusMutation = () =>
  useInvoiceMutation((input: { id: string; status: QuoteDecision }) =>
    apiSend<Invoice>('PATCH', `/invoices/${input.id}/quote-status`, {
      status: input.status,
    })
  );

export const usePlanInstallmentsMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: InstallmentPlanInput & { id: string }) => {
      const { id, ...body } = input;
      return apiSend<InvoiceInstallment[]>(
        'PUT',
        `/invoices/${id}/installments`,
        body
      );
    },
    onSuccess: () => invalidateAreas(client, [INVOICES_AREA]),
  });
};

/** Managers only; the invoices it paid go back to unpaid (18.07). */
export const useDeletePaymentMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiSend<null>('DELETE', `/payments/${id}`),
    onSuccess: () => invalidateAreas(client, [INVOICES_AREA]),
  });
};

export const useIssueInvoiceMutation = () =>
  useInvoiceMutation((id: string) =>
    apiSend<Invoice>('POST', `/invoices/${id}/issue`)
  );

export const useApproveDiscountMutation = () =>
  useInvoiceMutation((id: string) =>
    apiSend<Invoice>('POST', `/invoices/${id}/approve-discount`)
  );

export const useConvertQuoteMutation = () =>
  useInvoiceMutation((id: string) =>
    apiSend<Invoice>('POST', `/invoices/${id}/convert`)
  );

export const useCancelInvoiceMutation = () =>
  useInvoiceMutation((input: { id: string; reason: string }) =>
    apiSend<Invoice>('POST', `/invoices/${input.id}/cancel`, {
      reason: input.reason,
    })
  );

export const useCreatePaymentMutation = () => {
  const client = useQueryClient();
  const owner = useOutboxOwner();
  return useMutation({
    // Runs offline too: the change is kept in the outbox (15.14).
    networkMode: 'always',
    mutationFn: (input: NewPaymentInput) =>
      sendOrQueue<unknown>(owner, {
        kind: 'payment',
        label: String(input.amount),
        method: 'POST',
        path: '/payments',
        body: {
          ...input,
          allocations: input.allocations.length ? input.allocations : undefined,
        },
      }),
    onSuccess: () => invalidateAreas(client, [INVOICES_AREA]),
  });
};

export const useRecordPaymentMutation = () => {
  const client = useQueryClient();
  const owner = useOutboxOwner();
  return useMutation({
    // Runs offline too: the change is kept in the outbox (15.14).
    networkMode: 'always',
    mutationFn: (input: PaymentInput) =>
      sendOrQueue<unknown>(owner, {
        kind: 'payment',
        label: String(input.amount),
        method: 'POST',
        path: '/payments',
        body: {
          contactId: input.contactId,
          direction: 'receipt',
          amount: input.amount,
          method: input.method,
          paidAt: input.paidAt ?? new Date().toISOString(),
          reference: input.reference,
          note: input.note,
          allocations: [{ invoiceId: input.invoiceId, amount: input.amount }],
        },
      }),
    onSuccess: () => invalidateAreas(client, [INVOICES_AREA]),
  });
};
