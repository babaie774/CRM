import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiPage, apiSend } from '../http/request';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

export type DealStatus = 'open' | 'won' | 'lost';

export interface Deal {
  id: string;
  title: string;
  stageId: string;
  contactId: string;
  contactName: string | null;
  value: number | null;
  effectiveProbability: number;
  expectedCloseDate: string | null;
  status: DealStatus;
  daysInStage: number;
  daysIdle: number;
  isStale: boolean;
  ownerName: string | null;
}

export interface BoardColumn {
  stageId: string;
  stageName: string;
  count: number;
  value: number;
  staleCount: number;
  deals: Deal[];
}

export interface Board {
  pipelineId: string;
  pipelineName: string;
  columns: BoardColumn[];
}

export interface SaveDealInput {
  title: string;
  contactId: string;
  pipelineId?: string;
  stageId?: string;
  value?: number | null;
  probability?: number | null;
  expectedCloseDate?: string | null;
  competitors?: string[];
  notes?: string | null;
  ownerUserId?: string;
}

/** One deal with everything the detail page shows (05.06–05.13). */
export interface DealDetail extends Deal {
  pipelineId: string;
  stageName: string | null;
  probability: number | null;
  weightedValue: number;
  lostReason: string | null;
  closedAt: string | null;
  stageEnteredAt: string;
  competitors: string[];
  notes: string | null;
  ownerUserId: string;
  createdAt: string;
}

export type DealHistoryAction =
  'created' | 'moved' | 'won' | 'lost' | 'reopened';

export interface DealHistoryEntry {
  id: string;
  action: DealHistoryAction;
  fromStageName: string | null;
  toStageName: string | null;
  daysInStage: number | null;
  reason: string | null;
  actorName: string | null;
  createdAt: string;
}

export type DealRequiredField =
  'value' | 'expectedCloseDate' | 'probability' | 'notes' | 'competitors';

export interface PipelineStage {
  id: string;
  name: string;
  sortOrder: number;
  probability: number;
  staleDays: number | null;
  requiredFields: DealRequiredField[];
}

export interface Pipeline {
  id: string;
  name: string;
  isDefault: boolean;
  stages: PipelineStage[];
}

export interface SaveStageInput {
  id?: string;
  name: string;
  probability: number;
  staleDays: number | null;
  requiredFields: DealRequiredField[];
}

export interface SavePipelineInput {
  name: string;
  isDefault: boolean;
  stages: SaveStageInput[];
}

export type DealSortField =
  'createdAt' | 'value' | 'expectedCloseDate' | 'stageEnteredAt' | 'title';

export interface DealRow extends Deal {
  pipelineId: string;
  stageName: string | null;
  ownerUserId: string;
  createdAt: string;
}

export interface DealListFilter {
  page: number;
  pipelineId?: string;
  status?: DealStatus;
  search?: string;
  isStale?: boolean;
  ownerUserId?: string;
  contactId?: string;
  closeFrom?: string;
  closeTo?: string;
  sortBy?: DealSortField;
  sortDirection?: 'ASC' | 'DESC';
}

export const DEALS_AREA = 'deals';
const DEAL_PAGE_LIMIT = 30;

export const usePipelinesQuery = (isEnabled = true) =>
  useTenantQuery(
    [DEALS_AREA, 'pipelines'],
    () => apiGet<Pipeline[]>('/pipelines'),
    { isEnabled }
  );

export const useDealListQuery = (filter: DealListFilter) =>
  useTenantQuery([DEALS_AREA, 'list', filter], () =>
    apiPage<DealRow>('/deals', { ...filter, limit: DEAL_PAGE_LIMIT })
  );

export const useDealQuery = (id: string) =>
  useTenantQuery([DEALS_AREA, 'one', id], () =>
    apiGet<DealDetail>(`/deals/${id}`)
  );

export const useDealHistoryQuery = (id: string) =>
  useTenantQuery([DEALS_AREA, 'history', id], () =>
    apiGet<DealHistoryEntry[]>(`/deals/${id}/history`)
  );

export const useDealBoardQuery = () =>
  useTenantQuery([DEALS_AREA, 'board'], () => apiGet<Board>('/deals/board'));

const useDealMutation = <T>(run: (input: T) => Promise<Deal>) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: run,
    onSuccess: () => invalidateAreas(client, [DEALS_AREA]),
  });
};

export const useCreateDealMutation = () =>
  useDealMutation((input: SaveDealInput) =>
    apiSend<Deal>('POST', '/deals', input)
  );

export const useUpdateDealMutation = () =>
  useDealMutation((input: SaveDealInput & { id: string }) => {
    const { id, ...body } = input;
    return apiSend<Deal>('PUT', `/deals/${id}`, body);
  });

export const useReopenDealMutation = () =>
  useDealMutation((input: { id: string; reason: string; stageId?: string }) =>
    apiSend<Deal>('POST', `/deals/${input.id}/reopen`, {
      reason: input.reason,
      stageId: input.stageId,
    })
  );

export const useDeleteDealMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiSend<null>('DELETE', `/deals/${id}`),
    onSuccess: () => invalidateAreas(client, [DEALS_AREA]),
  });
};

export const useMoveDealMutation = () =>
  useDealMutation((input: { id: string; stageId: string }) =>
    apiSend<Deal>('POST', `/deals/${input.id}/move`, { stageId: input.stageId })
  );

export const useWinDealMutation = () =>
  useDealMutation((id: string) => apiSend<Deal>('POST', `/deals/${id}/won`));

export const useLoseDealMutation = () =>
  useDealMutation((input: { id: string; reason: string }) =>
    apiSend<Deal>('POST', `/deals/${input.id}/lost`, { reason: input.reason })
  );

/** Idempotent: a won deal has at most one order. */
export const useDealOrderMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiSend<{ id: string; number: number }>('POST', `/deals/${id}/order`),
    onSuccess: () => invalidateAreas(client, [DEALS_AREA, 'orders']),
  });
};

const usePipelineMutation = <T>(run: (input: T) => Promise<unknown>) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: run,
    onSuccess: () => invalidateAreas(client, [DEALS_AREA]),
  });
};

export const useSavePipelineMutation = () =>
  usePipelineMutation((input: SavePipelineInput & { id?: string }) => {
    const { id, ...body } = input;
    return id
      ? apiSend<Pipeline>('PUT', `/pipelines/${id}`, body)
      : apiSend<Pipeline>('POST', '/pipelines', body);
  });

export const useDeletePipelineMutation = () =>
  usePipelineMutation((id: string) =>
    apiSend<null>('DELETE', `/pipelines/${id}`)
  );
