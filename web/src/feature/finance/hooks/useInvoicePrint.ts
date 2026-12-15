'use client';

import {
  useContactQuery,
  useFinanceSettingsQuery,
  useInvoiceItemsQuery,
  useInvoiceQuery,
} from '@/api';
import { useSession } from '@/shared/hooks/auth/useSession';

/** Everything the official invoice print needs (18.09). */
export function useInvoicePrint(invoiceId: string) {
  const invoice = useInvoiceQuery(invoiceId);
  const items = useInvoiceItemsQuery(invoiceId);
  const session = useSession();
  const settings = useFinanceSettingsQuery(session.isManager);
  const contactId = invoice.data?.contactId ?? '';
  const contact = useContactQuery(contactId);
  return {
    invoice: invoice.data ?? null,
    items: items.data ?? [],
    seller: settings.data ?? null,
    buyer: contactId ? (contact.data ?? null) : null,
    isLoading: invoice.isPending || items.isPending,
    hasError: invoice.isError,
  };
}
