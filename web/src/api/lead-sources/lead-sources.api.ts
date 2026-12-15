import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiPage, apiSend } from '../http/request';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

export type LeadSourceKind = 'instagram' | 'divar' | 'sheypoor' | 'other';
export type LeadSourceEventStatus = 'created' | 'duplicate' | 'failed';

export interface LeadSource {
  id: string;
  name: string;
  kind: LeadSourceKind;
  /** After the site origin, e.g. /api/public/lead-sources/abc. */
  webhookPath: string;
  isActive: boolean;
  campaignId: string | null;
  leadCount: number;
  lastReceivedAt: string | null;
  lastError: string | null;
  hasSharedSecret: boolean;
  hasAppSecret: boolean;
  hasVerifyToken: boolean;
  hasPageAccessToken: boolean;
  createdAt: string;
}

/** Secrets are write-only: left out keeps the saved one. */
export interface SaveLeadSourceInput {
  name: string;
  kind: LeadSourceKind;
  isActive: boolean;
  campaignId?: string | null;
  sharedSecret?: string;
  appSecret?: string;
  verifyToken?: string;
  pageAccessToken?: string;
}

export interface LeadSourceEvent {
  id: string;
  externalId: string;
  status: LeadSourceEventStatus;
  leadId: string | null;
  contactName: string | null;
  error: string | null;
  createdAt: string;
}

const LEAD_SOURCES_AREA = 'lead-sources';

export const useLeadSourcesQuery = () =>
  useTenantQuery([LEAD_SOURCES_AREA, 'list'], () =>
    apiGet<LeadSource[]>('/lead-sources')
  );

export const useLeadSourceEventsQuery = (id: string, page: number) =>
  useTenantQuery([LEAD_SOURCES_AREA, 'events', id, page], () =>
    apiPage<LeadSourceEvent>(`/lead-sources/${id}/events`, { page, limit: 10 })
  );

export const useSaveLeadSourceMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: { id?: string; body: SaveLeadSourceInput }) =>
      input.id
        ? apiSend<LeadSource>('PUT', `/lead-sources/${input.id}`, input.body)
        : apiSend<LeadSource>('POST', '/lead-sources', input.body),
    onSuccess: () => invalidateAreas(client, [LEAD_SOURCES_AREA]),
  });
};

export const useDeleteLeadSourceMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiSend<null>('DELETE', `/lead-sources/${id}`),
    onSuccess: () => invalidateAreas(client, [LEAD_SOURCES_AREA]),
  });
};
