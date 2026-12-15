'use client';

import { useState } from 'react';

import {
  useTicketActionMutation,
  useTicketCategoriesQuery,
  useUpdateTicketMutation,
} from '@/api';
import { useContactOptions } from '@/shared/hooks/useContactOptions';
import { useUserOptions } from '@/shared/hooks/useUserOptions';

import type { Ticket, TicketPriority } from './types';

/** Change a ticket's subject, priority, category, contact or assignee. */
export function useTicketEdit(ticket: Ticket, onSaved: () => void) {
  const categories = useTicketCategoriesQuery();
  const users = useUserOptions();
  const update = useUpdateTicketMutation();
  const assign = useTicketActionMutation();
  const contact = useContactOptions(
    ticket.contactId
      ? { value: ticket.contactId, label: ticket.contactName ?? '—' }
      : null
  );
  const [fields, setFields] = useState({
    subject: ticket.subject,
    priority: ticket.priority,
    categoryId: ticket.categoryId ?? '',
    assigneeUserId: ticket.assigneeUserId ?? '',
  });
  const setField = <K extends keyof typeof fields>(
    name: K,
    value: (typeof fields)[K]
  ) => setFields(current => ({ ...current, [name]: value }));

  const saveAssignee = () => {
    if (fields.assigneeUserId === (ticket.assigneeUserId ?? '')) {
      onSaved();
      return;
    }
    assign.mutate(
      {
        id: ticket.id,
        action: 'assign',
        body: { assigneeUserId: fields.assigneeUserId || null },
      },
      { onSuccess: onSaved }
    );
  };

  return {
    fields,
    setField,
    contact,
    users,
    categories: (categories.data ?? []).map(item => ({
      value: item.id,
      label: item.name,
    })),
    isSaving: update.isPending || assign.isPending,
    error: (update.error ?? assign.error)?.message,
    submit: () =>
      update.mutate(
        {
          id: ticket.id,
          subject: fields.subject.trim(),
          priority: fields.priority as TicketPriority,
          categoryId: fields.categoryId || null,
          contactId: contact.selected?.value ?? null,
        },
        { onSuccess: saveAssignee }
      ),
  };
}

export type TicketEditState = ReturnType<typeof useTicketEdit>;
