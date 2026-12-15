'use client';

import {
  useCampaignListQuery,
  useReferrersQuery,
  useSaveCampaignMutation,
  type CampaignStatus,
  type SaveCampaignInput,
} from '@/api';
import { useSession } from '@/shared/hooks/auth/useSession';
import { useUrlState } from '@/shared/hooks/useUrlState';

import { CAMPAIGN_STATUS_LABELS } from '../constants/campaigns-text';

const isStatus = (value: string): value is CampaignStatus =>
  value in CAMPAIGN_STATUS_LABELS;

export function useCampaignList() {
  const url = useUrlState();
  const statusParam = url.get('status', '');
  const status = isStatus(statusParam) ? statusParam : undefined;
  const search = url.get('q', '');
  const page = Number(url.get('page', '1')) || 1;
  const list = useCampaignListQuery({
    status,
    search: search || undefined,
    page,
  });
  const referrers = useReferrersQuery();
  const save = useSaveCampaignMutation();
  const session = useSession();

  return {
    status: status ?? '',
    search,
    page,
    result: list.data,
    isLoading: list.isPending,
    hasError: list.isError,
    isManager: session.isManager,
    referrers: referrers.data ?? [],
    setStatus: (value: string) =>
      url.set({ status: value || undefined, page: undefined }),
    setSearch: (value: string) =>
      url.set({ q: value || undefined, page: undefined }),
    setPage: (value: number) => url.set({ page: value }),
    isSaving: save.isPending,
    saveError: save.error?.message,
    create: (input: SaveCampaignInput, onDone: (id: string) => void) =>
      save.mutate(input, { onSuccess: campaign => onDone(campaign.id) }),
  };
}
