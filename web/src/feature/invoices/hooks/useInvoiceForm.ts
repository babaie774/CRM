'use client';

import { useState } from 'react';

import {
  useCreateInvoiceMutation,
  useProductsQuery,
  useQuotePriceMutation,
  type Invoice,
  type InvoiceKind,
  type ProductPrice,
} from '@/api';
import type { SelectOption } from '@/shared/components/base/Field';
import { todayInputDate } from '@/shared/utils/format';

import {
  emptyItem,
  itemFromPrice,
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
    isSaving: create.isPending,
    error: create.error?.message,
    submit,
  };
}
