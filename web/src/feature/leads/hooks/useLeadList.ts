'use client';

import {
  useCampaignOptionsQuery,
  useCreateLeadMutation,
  useLeadListQuery,
  useTransferLeadsMutation,
  type LeadListFilter,
} from '@/api';
import { useSession } from '@/shared/hooks/auth/useSession';
import { useContactOptions } from '@/shared/hooks/useContactOptions';
import { useUrlState } from '@/shared/hooks/useUrlState';
import { useUserOptions } from '@/shared/hooks/useUserOptions';

import { LEAD_VIEW_TABS, type LeadView } from '../constants/leads-text';

const DEFAULT_VIEW: LeadView = 'open';

const isView = (value: string): value is LeadView =>
  LEAD_VIEW_TABS.some(tab => tab.view === value);

const VIEW_FILTERS: Record<LeadView, Omit<LeadListFilter, 'page'>> = {
  open: { status: 'new' },
  unassigned: { isUnassigned: true },
  review: { status: 'needs_review' },
  mine: {},
  converted: { status: 'converted' },
  lost: { status: 'lost' },
  all: {},
};

export interface NewLeadInput {
  isExisting: boolean;
  name: string;
  phone: string;
  email: string;
  source: string;
  city: string;
  topic: string;
  need: string;
  campaignId: string;
}

const text = (value: string) => value.trim() || undefined;

export function useLeadList() {
  const session = useSession();
  const url = useUrlState();
  const tabs = LEAD_VIEW_TABS.filter(
    tab => session.isManager || !tab.isManagerOnly
  );
  const viewParam = url.get('view', DEFAULT_VIEW);
  const view =
    isView(viewParam) && tabs.some(tab => tab.view === viewParam)
      ? viewParam
      : DEFAULT_VIEW;
  const campaignId = url.get('campaign', '');
  const page = Number(url.get('page', '1')) || 1;
  const hasMarketing = session.hasPackage('marketing');
  const userId = session.profile?.userId;
  const list = useLeadListQuery({
    ...VIEW_FILTERS[view],
    ...(view === 'mine' && userId ? { ownerUserId: userId } : {}),
    campaignId: campaignId || undefined,
    page,
  });
  const campaigns = useCampaignOptionsQuery(hasMarketing);
  const create = useCreateLeadMutation();
  const transfer = useTransferLeadsMutation();
  const contacts = useContactOptions();
  const users = useUserOptions();

  return {
    tabs,
    view,
    page,
    campaignId,
    result: list.data,
    isLoading: list.isPending,
    hasError: list.isError,
    isManager: session.isManager,
    hasMarketing,
    campaignOptions: (campaigns.data?.items ?? []).map(campaign => ({
      value: campaign.id,
      label: campaign.name,
    })),
    users,
    contacts,
    setView: (value: LeadView) => url.set({ view: value, page: undefined }),
    setCampaign: (value: string) =>
      url.set({ campaign: value || undefined, page: undefined }),
    setPage: (value: number) => url.set({ page: value }),
    isCreating: create.isPending,
    createError: create.error?.message,
    createLead: (input: NewLeadInput, onDone: (id: string) => void) =>
      create.mutate(
        {
          contactId: input.isExisting ? contacts.selected?.value : undefined,
          name: input.isExisting ? undefined : text(input.name),
          phone: input.isExisting ? undefined : text(input.phone),
          email: input.isExisting ? undefined : text(input.email),
          source: text(input.source),
          city: text(input.city),
          topic: text(input.topic),
          need: text(input.need),
          campaignId: input.campaignId || undefined,
        },
        { onSuccess: lead => onDone(lead.id) }
      ),
    isTransferring: transfer.isPending,
    transferError: transfer.error?.message,
    transferResult: transfer.data?.moved,
    transferLeads: (input: {
      fromUserId: string;
      toUserId: string;
      reason: string;
    }) =>
      transfer.mutate({
        fromUserId: input.fromUserId,
        toUserId: input.toUserId || null,
        reason: input.reason.trim(),
      }),
  };
}
