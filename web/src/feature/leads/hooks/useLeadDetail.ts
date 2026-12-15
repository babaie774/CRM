'use client';

import {
  useAssignLeadMutation,
  useCampaignOptionsQuery,
  useLeadHistoryQuery,
  useLeadQuery,
  useLeadStatusMutation,
  useLostReasonsQuery,
  useUpdateLeadMutation,
  type LeadStatus,
  type SaveLeadInput,
} from '@/api';
import { useSession } from '@/shared/hooks/auth/useSession';
import { useUserOptions } from '@/shared/hooks/useUserOptions';

export function useLeadDetail(id: string) {
  const session = useSession();
  const lead = useLeadQuery(id);
  const history = useLeadHistoryQuery(id);
  const reasons = useLostReasonsQuery();
  const hasMarketing = session.hasPackage('marketing');
  const campaigns = useCampaignOptionsQuery(hasMarketing);
  const users = useUserOptions();
  const update = useUpdateLeadMutation();
  const status = useLeadStatusMutation();
  const assign = useAssignLeadMutation();
  const data = lead.data;
  const userId = session.profile?.userId;

  return {
    lead: data,
    history: history.data ?? [],
    isLoading: lead.isPending,
    hasError: lead.isError,
    isManager: session.isManager,
    campaignName:
      campaigns.data?.items.find(item => item.id === data?.campaignId)?.name ??
      null,
    reasonOptions: (reasons.data ?? [])
      .filter(reason => reason.isActive)
      .map(reason => ({ value: reason.id, label: reason.label })),
    users,
    canTake: Boolean(data && !data.ownerUserId && userId && !session.isManager),
    isSaving: update.isPending,
    saveError: update.error?.message,
    save: (values: SaveLeadInput, onDone: () => void) =>
      update.mutate({ id, values }, { onSuccess: onDone }),
    isChangingStatus: status.isPending,
    statusError: status.error?.message,
    changeStatus: (
      input: { status: LeadStatus; lostReasonId?: string; note?: string },
      onDone: () => void
    ) => status.mutate({ id, ...input }, { onSuccess: onDone }),
    isAssigning: assign.isPending,
    assignError: assign.error?.message,
    assignTo: (
      input: { userId: string; reason?: string },
      onDone: () => void
    ) =>
      assign.mutate(
        { id, userId: input.userId || null, reason: input.reason },
        { onSuccess: onDone }
      ),
    take: () => (userId ? assign.mutate({ id, userId }) : undefined),
  };
}

export type LeadDetailState = ReturnType<typeof useLeadDetail>;
