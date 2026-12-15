'use client';

import {
  useCancelPayLinkMutation,
  useCreatePayLinkMutation,
  useFinanceSettingsQuery,
  useInvoiceInstallmentsQuery,
  useInvoiceQuery,
  useInvoiceTaxQuery,
  usePayLinksQuery,
  useSendTaxMutation,
  useCheckTaxMutation,
} from '@/api';
import { useSession } from '@/shared/hooks/auth/useSession';
import { mutationState } from '@/shared/hooks/mutation-state';

const PAYABLE = ['issued', 'partially_paid'];

/** Pay links and tax filing on an invoice page; managers only (18.16, 18.18). */
export function useInvoiceFinance(invoiceId: string) {
  const session = useSession();
  const isManager = session.isManager;
  const invoice = useInvoiceQuery(invoiceId);
  const settings = useFinanceSettingsQuery(isManager);
  const links = usePayLinksQuery(invoiceId, isManager);
  const installments = useInvoiceInstallmentsQuery(invoiceId);
  const tax = useInvoiceTaxQuery(invoiceId, isManager);
  const create = useCreatePayLinkMutation();
  const cancel = useCancelPayLinkMutation();
  const send = useSendTaxMutation();
  const check = useCheckTaxMutation();
  const data = invoice.data;
  const submissions = tax.data ?? [];
  const lastOriginal = submissions.find(row => row.subject === 'original');

  return {
    isManager,
    isInvoice: data?.kind === 'invoice',
    isIssued: Boolean(data && data.status !== 'draft'),
    isPayable: Boolean(data && PAYABLE.includes(data.status)),
    isOnlineReady: settings.data?.isOnlinePaymentReady ?? false,
    isTaxEnabled: settings.data?.isTaxEnabled ?? false,
    links: links.data ?? [],
    installments: (installments.data ?? []).filter(row => !row.isPaid),
    submissions,
    canCancelTax: lastOriginal?.status === 'accepted',
    create: mutationState(create),
    cancel: mutationState(cancel),
    send: mutationState(send),
    check: mutationState(check),
  };
}
