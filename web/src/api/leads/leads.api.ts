import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiPage, apiSend } from '../http/request';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

export type LeadStatus =
  | 'new'
  | 'awaiting_call'
  | 'responded'
  | 'needs_review'
  | 'invalid'
  | 'converted'
  | 'lost';
export type LeadQuality = 'unchecked' | 'valid' | 'invalid' | 'unrelated';
export type LeadTimeframe = 'today' | 'next_week' | 'next_month' | 'unknown';
export type LeadReadiness = 'needs_info' | 'comparing' | 'ready' | 'no_intent';
export type LeadChannel = 'manual' | 'form' | 'api' | 'call' | 'chat';
export type LeadHistoryKind =
  'created' | 'status' | 'assigned' | 'reclaimed' | 'reactivated';

export interface LeadUtm {
  source?: string;
  medium?: string;
  campaign?: string;
  term?: string;
  content?: string;
  referrer?: string;
  landingUrl?: string;
}

export interface Lead {
  id: string;
  contactId: string;
  contactName: string | null;
  status: LeadStatus;
  quality: LeadQuality;
  channel: LeadChannel;
  source: string | null;
  campaignId: string | null;
  utm: LeadUtm | null;
  referrerContactId: string | null;
  referrerName: string | null;
  city: string | null;
  topic: string | null;
  need: string | null;
  interestProductIds: string[];
  objections: string[];
  budget: number | null;
  timeframe: LeadTimeframe | null;
  readiness: LeadReadiness | null;
  manualScore: number | null;
  autoScore: number;
  score: number;
  ownerUserId: string | null;
  ownerName: string | null;
  assignedAt: string | null;
  firstResponseAt: string | null;
  lostReasonId: string | null;
  lostReason: string | null;
  lostNote: string | null;
  closedAt: string | null;
  isReturning: boolean;
  createdAt: string;
}

export interface LeadHistoryEntry {
  id: string;
  kind: LeadHistoryKind;
  fromValue: string | null;
  toValue: string | null;
  note: string | null;
  actorName: string | null;
  createdAt: string;
}

export interface LostReason {
  id: string;
  label: string;
  sortOrder: number;
  isActive: boolean;
}

export interface LeadListFilter {
  status?: LeadStatus;
  quality?: LeadQuality;
  ownerUserId?: string;
  isUnassigned?: boolean;
  campaignId?: string;
  contactId?: string;
  page: number;
}

export interface SaveLeadInput {
  source?: string;
  campaignId?: string | null;
  referrerContactId?: string | null;
  city?: string;
  topic?: string;
  need?: string;
  interestProductIds?: string[];
  objections?: string[];
  budget?: number | null;
  timeframe?: LeadTimeframe | null;
  readiness?: LeadReadiness | null;
  manualScore?: number | null;
  quality?: LeadQuality;
}

export interface CreateLeadInput extends SaveLeadInput {
  contactId?: string;
  name?: string;
  phone?: string;
  email?: string;
}

export const LEADS_AREA = 'leads';
const PAGE_LIMIT = 30;

export const useLeadListQuery = (filter: LeadListFilter) =>
  useTenantQuery([LEADS_AREA, 'list', filter], () =>
    apiPage<Lead>('/leads', { ...filter, limit: PAGE_LIMIT })
  );

export const useLeadQuery = (id: string) =>
  useTenantQuery([LEADS_AREA, 'detail', id], () =>
    apiGet<Lead>(`/leads/${id}`)
  );

export const useLeadHistoryQuery = (id: string) =>
  useTenantQuery([LEADS_AREA, 'history', id], () =>
    apiGet<LeadHistoryEntry[]>(`/leads/${id}/history`)
  );

export const useLostReasonsQuery = () =>
  useTenantQuery([LEADS_AREA, 'lost-reasons'], () =>
    apiGet<LostReason[]>('/lead-lost-reasons')
  );

const useLeadsMutation = <TInput, TResult>(
  send: (input: TInput) => Promise<TResult>
) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: send,
    onSuccess: () => invalidateAreas(client, [LEADS_AREA]),
  });
};

export const useCreateLeadMutation = () =>
  useLeadsMutation((input: CreateLeadInput) =>
    apiSend<Lead>('POST', '/leads', input)
  );

export const useUpdateLeadMutation = () =>
  useLeadsMutation((input: { id: string; values: SaveLeadInput }) =>
    apiSend<Lead>('PUT', `/leads/${input.id}`, input.values)
  );

export const useLeadStatusMutation = () =>
  useLeadsMutation(
    (input: {
      id: string;
      status: LeadStatus;
      lostReasonId?: string;
      note?: string;
    }) =>
      apiSend<Lead>('POST', `/leads/${input.id}/status`, {
        status: input.status,
        lostReasonId: input.lostReasonId,
        note: input.note,
      })
  );

export const useAssignLeadMutation = () =>
  useLeadsMutation(
    (input: { id: string; userId: string | null; reason?: string }) =>
      apiSend<Lead>('POST', `/leads/${input.id}/assign`, {
        userId: input.userId,
        reason: input.reason,
      })
  );

export const useTransferLeadsMutation = () =>
  useLeadsMutation(
    (input: { fromUserId: string; toUserId: string | null; reason: string }) =>
      apiSend<{ moved: number }>('POST', '/leads/transfer', input)
  );

export const useSaveLostReasonMutation = () =>
  useLeadsMutation(
    (input: {
      id?: string;
      label: string;
      sortOrder: number;
      isActive: boolean;
    }) =>
      input.id
        ? apiSend<LostReason>('PUT', `/lead-lost-reasons/${input.id}`, {
            label: input.label,
            sortOrder: input.sortOrder,
            isActive: input.isActive,
          })
        : apiSend<LostReason>('POST', '/lead-lost-reasons', {
            label: input.label,
            sortOrder: input.sortOrder,
            isActive: input.isActive,
          })
  );

export const useDeleteLostReasonMutation = () =>
  useLeadsMutation((id: string) =>
    apiSend<null>('DELETE', `/lead-lost-reasons/${id}`)
  );
