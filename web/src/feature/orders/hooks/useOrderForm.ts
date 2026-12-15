'use client';

import { useState } from 'react';

import { useSaveOrderMutation, type OrderDetail } from '@/api';
import { useContactOptions } from '@/shared/hooks/useContactOptions';
import { useUserOptions } from '@/shared/hooks/useUserOptions';

import {
  emptyOrderItem,
  orderTotalRials,
  rowsFromOrder,
  toOrderItems,
  type OrderItemRow,
} from '../utils/order-form';

export function useOrderForm(
  order: OrderDetail | undefined,
  onSaved: (order: OrderDetail) => void
) {
  const contacts = useContactOptions();
  const users = useUserOptions();
  const save = useSaveOrderMutation(order?.id);
  const [handoffUserId, setHandoffUserId] = useState(
    order?.handoffUserId ?? ''
  );
  const [notes, setNotes] = useState(order?.notes ?? '');
  const [items, setItems] = useState<OrderItemRow[]>(
    order ? rowsFromOrder(order) : [emptyOrderItem(1)]
  );
  const contactId = order?.contactId ?? contacts.selected?.value;

  const updateItem = (
    key: number,
    field: 'description' | 'quantity' | 'unitPrice',
    value: string
  ) =>
    setItems(rows =>
      rows.map(row => (row.key === key ? { ...row, [field]: value } : row))
    );

  return {
    isNew: !order,
    contacts,
    users,
    handoffUserId,
    setHandoffUserId,
    notes,
    setNotes,
    items,
    updateItem,
    addItem: () =>
      setItems(rows => [
        ...rows,
        emptyOrderItem(Math.max(0, ...rows.map(row => row.key)) + 1),
      ]),
    removeItem: (key: number) =>
      setItems(rows =>
        rows.length > 1 ? rows.filter(row => row.key !== key) : rows
      ),
    previewTotal: orderTotalRials(items),
    canSubmit: Boolean(contactId),
    isSaving: save.isPending,
    error: save.error?.message,
    submit: () => {
      if (!contactId) return;
      save.mutate(
        {
          contactId,
          handoffUserId: handoffUserId || null,
          notes: notes.trim() || undefined,
          items: toOrderItems(items),
        },
        { onSuccess: onSaved }
      );
    },
  };
}
