'use client';

import { useState } from 'react';

import {
  useCreateInvoiceMutation,
  type Invoice,
  type InvoiceKind,
} from '@/api';
import { todayInputDate } from '@/shared/utils/format';

import {
  emptyItem,
  previewTotalRials,
  toInvoiceInput,
  type ItemRow,
} from '../utils/invoice-form';

import { useContactOptions } from '@/shared/hooks/useContactOptions';

export function useInvoiceForm(onSaved: (invoice: Invoice) => void) {
  const contacts = useContactOptions();
  const create = useCreateInvoiceMutation();
  const [kind, setKind] = useState<InvoiceKind>('invoice');
  const [dates, setDates] = useState({
    issueDate: todayInputDate(),
    dueDate: '',
  });
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<ItemRow[]>([emptyItem(1)]);

  const updateItem = (
    key: number,
    field: keyof Omit<ItemRow, 'key'>,
    value: string
  ) =>
    setItems(rows =>
      rows.map(row => (row.key === key ? { ...row, [field]: value } : row))
    );
  const addItem = () =>
    setItems(rows => [
      ...rows,
      emptyItem(Math.max(0, ...rows.map(row => row.key)) + 1),
    ]);
  const removeItem = (key: number) =>
    setItems(rows =>
      rows.length > 1 ? rows.filter(row => row.key !== key) : rows
    );

  const submit = () => {
    if (!contacts.selected) return;
    create.mutate(
      toInvoiceInput({
        kind,
        contactId: contacts.selected.value,
        ...dates,
        notes,
        items,
      }),
      { onSuccess: onSaved }
    );
  };

  return {
    contacts,
    kind,
    setKind,
    dates,
    setDates,
    notes,
    setNotes,
    items,
    updateItem,
    addItem,
    removeItem,
    previewTotal: previewTotalRials(items),
    canSubmit: Boolean(contacts.selected),
    isSaving: create.isPending,
    error: create.error?.message,
    submit,
  };
}
