'use client';

import { useState } from 'react';

import {
  useCreateInvoiceMutation,
  useProductsQuery,
  useQuotePriceMutation,
  useUpdateInvoiceMutation,
  type Invoice,
  type InvoiceItem,
  type InvoiceKind,
  type ProductPrice,
} from '@/api';
import type { SelectOption } from '@/shared/components/base/Field';
import { todayInputDate } from '@/shared/utils/format';

import {
  emptyItem,
  itemFromPrice,
  previewTotalRials,
  rowsFromItems,
  toInvoiceInput,
  type ItemRow,
} from '../utils/invoice-form';

import { useContactOptions } from '@/shared/hooks/useContactOptions';

export interface InvoiceDraft {
  invoice: Invoice;
  items: InvoiceItem[];
}

/** A new invoice or quote, or an edit of a draft (09.02, 18.01). */
export function useInvoiceForm(
  onSaved: (invoice: Invoice) => void,
  initial: InvoiceDraft | null = null
) {
  const draft = initial?.invoice;
  const contacts = useContactOptions(
    draft ? { value: draft.contactId, label: draft.contactName ?? '—' } : null
  );
  const create = useCreateInvoiceMutation();
  const update = useUpdateInvoiceMutation();
  const [kind, setKind] = useState<InvoiceKind>(draft?.kind ?? 'invoice');
  const [dates, setDates] = useState({
    issueDate: draft?.issueDate.slice(0, 10) ?? todayInputDate(),
    dueDate: draft?.dueDate?.slice(0, 10) ?? '',
    validUntil: draft?.validUntil?.slice(0, 10) ?? '',
  });
  const [notes, setNotes] = useState(draft?.notes ?? '');
  const [items, setItems] = useState<ItemRow[]>(
    initial?.items.length ? rowsFromItems(initial.items) : [emptyItem(1)]
  );

  const updateItem = (
    key: number,
    field: keyof Omit<ItemRow, 'key'>,
    value: string
  ) =>
    setItems(rows =>
      rows.map(row => (row.key === key ? { ...row, [field]: value } : row))
    );
  const nextKey = (rows: ItemRow[]) =>
    Math.max(0, ...rows.map(row => row.key)) + 1;
  const addItem = () => setItems(rows => [...rows, emptyItem(nextKey(rows))]);

  const [productSearch, setProductSearch] = useState('');
  const products = useProductsQuery({
    page: 1,
    search: productSearch || undefined,
    isActive: true,
  });
  const quote = useQuotePriceMutation();
  const [lastPrice, setLastPrice] = useState<ProductPrice | null>(null);
  /** Adds a line at the customer's price (price list, else base price). */
  const pickProduct = (option: SelectOption | null) => {
    if (!option) return;
    quote.mutate(
      { productId: option.value, contactId: contacts.selected?.value ?? null },
      {
        onSuccess: price => {
          if (!price) return;
          setLastPrice(price);
          setItems(rows => {
            const kept = rows.filter(
              row => row.description.trim() || row.unitPrice.trim()
            );
            return [...kept, itemFromPrice(nextKey(rows), price)];
          });
        },
      }
    );
  };
  const removeItem = (key: number) =>
    setItems(rows =>
      rows.length > 1 ? rows.filter(row => row.key !== key) : rows
    );

  const submit = () => {
    if (!contacts.selected) return;
    const body = toInvoiceInput({
      kind,
      contactId: contacts.selected.value,
      ...dates,
      notes,
      items,
    });
    if (draft) update.mutate({ ...body, id: draft.id }, { onSuccess: onSaved });
    else create.mutate(body, { onSuccess: onSaved });
  };
  const mutation = draft ? update : create;

  return {
    isEditing: Boolean(draft),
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
    products: {
      options: (products.data?.items ?? []).map(product => ({
        value: product.id,
        label: product.name,
      })),
      setSearch: setProductSearch,
      pick: pickProduct,
      isBusy: quote.isPending,
      lastPrice,
      error: quote.error?.message,
    },
    previewTotal: previewTotalRials(items),
    canSubmit: Boolean(contacts.selected),
    isSaving: mutation.isPending,
    error: mutation.error?.message,
    submit,
  };
}
