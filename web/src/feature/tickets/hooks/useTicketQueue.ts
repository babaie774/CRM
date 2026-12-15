'use client';

import {
  useCreateTicketMutation,
  useTicketCategoriesQuery,
  useTicketListQuery,
  useTicketSummaryQuery,
  type TicketChannel,
  type TicketPriority,
  type TicketView,
} from '@/api';
import { useContactOptions } from '@/shared/hooks/useContactOptions';
import { useUrlState } from '@/shared/hooks/useUrlState';

import { VIEW_TABS } from '../constants/tickets-text';

const DEFAULT_VIEW: TicketView = 'active';

const isView = (value: string): value is TicketView =>
  VIEW_TABS.some(tab => tab.view === value);

export interface NewTicketInput {
  subject: string;
  description: string;
  priority: TicketPriority;
  channel: TicketChannel;
  categoryId: string;
}

export function useTicketQueue() {
  const url = useUrlState();
  const viewParam = url.get('view', DEFAULT_VIEW);
  const view = isView(viewParam) ? viewParam : DEFAULT_VIEW;
  const search = url.get('q', '');
  const page = Number(url.get('page', '1')) || 1;
  const list = useTicketListQuery({ view, search: search || undefined, page });
  const summary = useTicketSummaryQuery();
  const categories = useTicketCategoriesQuery();
  const create = useCreateTicketMutation();
  const contacts = useContactOptions();

  return {
    view,
    search,
    page,
    result: list.data,
    summary: summary.data,
    isLoading: list.isPending,
    hasError: list.isError,
    categoryOptions: (categories.data ?? []).map(category => ({
      value: category.id,
      label: category.name,
    })),
    contacts,
    setView: (value: TicketView) => url.set({ view: value, page: undefined }),
    setSearch: (value: string) =>
      url.set({ q: value || undefined, page: undefined }),
    setPage: (value: number) => url.set({ page: value }),
    isCreating: create.isPending,
    createError: create.error?.message,
    createTicket: (input: NewTicketInput, onDone: (id: string) => void) =>
      create.mutate(
        {
          subject: input.subject.trim(),
          description: input.description.trim() || undefined,
          priority: input.priority,
          channel: input.channel,
          categoryId: input.categoryId || undefined,
          contactId: contacts.selected?.value,
        },
        { onSuccess: ticket => onDone(ticket.id) }
      ),
  };
}
