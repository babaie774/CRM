import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiSend } from '../http/request';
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
  value?: number;
  expectedCloseDate?: string;
}

export const DEALS_AREA = 'deals';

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
