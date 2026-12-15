import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiPage, apiSend } from '../http/request';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

export type TicketStatus =
  'open' | 'in_progress' | 'waiting_customer' | 'resolved' | 'closed';
export type TicketPriority = 'low' | 'normal' | 'high' | 'urgent';
export type TicketChannel =
  'phone' | 'sms' | 'email' | 'in_person' | 'portal' | 'other';
export type TicketView =
  'active' | 'mine' | 'unassigned' | 'breached' | 'resolved' | 'all';

export interface Ticket {
  id: string;
  number: number;
  subject: string;
  description: string | null;
  status: TicketStatus;
  priority: TicketPriority;
  channel: TicketChannel;
  categoryId: string | null;
  categoryName: string | null;
  contactId: string | null;
  contactName: string | null;
  assigneeUserId: string | null;
  assigneeName: string | null;
  firstResponseDueAt: string;
  resolveDueAt: string;
  firstRespondedAt: string | null;
  resolvedAt: string | null;
  isBreached: boolean;
  escalationLevel: number;
  satisfactionScore: number | null;
  satisfactionComment: string | null;
  dissatisfactionReason: string | null;
  createdAt: string;
}

export interface TicketMessage {
  id: string;
  body: string;
  isInternal: boolean;
  authorName: string | null;
  createdAt: string;
}

export interface TicketDetail extends Ticket {
  messages: TicketMessage[];
}

export interface TicketSummary {
  activeCount: number;
  unassignedCount: number;
  breachedCount: number;
  resolvedLastMonthCount: number;
  onTimeRatePercent: number | null;
  averageSatisfaction: number | null;
}

export interface TicketCategory {
  id: string;
  name: string;
  responseHours: number;
  resolveHours: number;
  defaultAssigneeUserId: string | null;
  isActive: boolean;
}

export interface CreateTicketInput {
  subject: string;
  description?: string;
  priority: TicketPriority;
  channel: TicketChannel;
  categoryId?: string;
  contactId?: string;
}

export interface SaveTicketCategoryInput {
  name: string;
  responseHours: number;
  resolveHours: number;
  defaultAssigneeUserId?: string | null;
  isActive: boolean;
}

export interface UpdateTicketInput {
  subject?: string;
  priority?: TicketPriority;
  categoryId?: string | null;
  contactId?: string | null;
}

export const TICKETS_AREA = 'tickets';
const PAGE_LIMIT = 30;

export const useTicketListQuery = (filter: {
  view: TicketView;
  search?: string;
  page: number;
}) =>
  useTenantQuery([TICKETS_AREA, 'list', filter], () =>
    apiPage<Ticket>('/tickets', { ...filter, limit: PAGE_LIMIT })
  );

export const useTicketSummaryQuery = () =>
  useTenantQuery([TICKETS_AREA, 'summary'], () =>
    apiGet<TicketSummary>('/tickets/summary')
  );

export const useTicketQuery = (id: string) =>
  useTenantQuery([TICKETS_AREA, 'detail', id], () =>
    apiGet<TicketDetail>(`/tickets/${id}`)
  );

export const useTicketCategoriesQuery = (shouldIncludeInactive = false) =>
  useTenantQuery([TICKETS_AREA, 'categories', shouldIncludeInactive], () =>
    apiGet<TicketCategory[]>('/ticket-categories', {
      includeInactive: shouldIncludeInactive,
    })
  );

const useTicketMutation = <TInput>(
  send: (input: TInput) => Promise<TicketDetail>
) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: send,
    onSuccess: () => invalidateAreas(client, [TICKETS_AREA]),
  });
};

export const useCreateTicketMutation = () =>
  useTicketMutation((input: CreateTicketInput) =>
    apiSend<TicketDetail>('POST', '/tickets', input)
  );

export const useUpdateTicketMutation = () =>
  useTicketMutation((input: UpdateTicketInput & { id: string }) => {
    const { id, ...body } = input;
    return apiSend<TicketDetail>('PATCH', `/tickets/${id}`, body);
  });

/** Managers only. */
export const useDeleteTicketMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiSend<null>('DELETE', `/tickets/${id}`),
    onSuccess: () => invalidateAreas(client, [TICKETS_AREA]),
  });
};

export const useDeleteTicketCategoryMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiSend<null>('DELETE', `/ticket-categories/${id}`),
    onSuccess: () => invalidateAreas(client, [TICKETS_AREA]),
  });
};

export const useTicketActionMutation = () =>
  useTicketMutation(
    (input: {
      id: string;
      action: 'assign' | 'status' | 'escalate' | 'messages' | 'rating';
      body: Record<string, unknown>;
    }) =>
      apiSend<TicketDetail>(
        'POST',
        `/tickets/${input.id}/${input.action}`,
        input.body
      )
  );

export const useSaveTicketCategoryMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: SaveTicketCategoryInput & { id?: string }) =>
      input.id
        ? apiSend<TicketCategory>('PUT', `/ticket-categories/${input.id}`, {
            ...input,
            id: undefined,
          })
        : apiSend<TicketCategory>('POST', '/ticket-categories', input),
    onSuccess: () => invalidateAreas(client, [TICKETS_AREA]),
  });
};
