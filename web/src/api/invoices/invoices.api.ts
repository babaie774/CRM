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
}

export interface InvoiceItem {
  id: string;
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
}

export const INVOICES_AREA = 'invoices';
const PAGE_LIMIT = 20;

export const useInvoiceListQuery = (filter: {
  kind?: InvoiceKind;
  status?: InvoiceStatus;
  contactId?: string;
  isOverdue?: boolean;
  page: number;
}) =>
  useTenantQuery([INVOICES_AREA, 'list', filter], () =>
    apiPage<Invoice>('/invoices', { ...filter, limit: PAGE_LIMIT })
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
          paidAt: new Date().toISOString(),
          allocations: [{ invoiceId: input.invoiceId, amount: input.amount }],
        },
      }),
    onSuccess: () => invalidateAreas(client, [INVOICES_AREA]),
  });
};
