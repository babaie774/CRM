'use client';

import { useContactQuery, useStatementQuery } from '@/api';
import { useContactOptions } from '@/shared/hooks/useContactOptions';
import { useUrlState } from '@/shared/hooks/useUrlState';

/** A contact's running account: invoices, receipts and refunds (18.10). */
export function useStatement() {
  const url = useUrlState();
  const contactId = url.get('contact');
  const statement = useStatementQuery(contactId);
  const contact = useContactOptions(
    contactId ? { value: contactId, label: url.get('name') || '—' } : null
  );
  const named = useContactQuery(
    contactId,
    Boolean(contactId) && !url.get('name')
  );
  const rows = statement.data ?? [];
  const selected =
    contact.selected && named.data && !url.get('name')
      ? { value: contact.selected.value, label: named.data.name }
      : contact.selected;
  return {
    contactId,
    contact: { ...contact, selected },
    rows,
    finalBalance: rows.length ? rows[rows.length - 1].balance : 0,
    isLoading: Boolean(contactId) && statement.isPending,
    hasError: statement.isError,
    setContact: (option: { value: string; label: string } | null) => {
      contact.setSelected(option);
      url.set({ contact: option?.value, name: option?.label });
    },
  };
}
