'use client';

import {
  useCampaignOptionsQuery,
  useDeleteRoutingMemberMutation,
  useDeleteRoutingRuleMutation,
  useDeleteScoreRuleMutation,
  useRoutingMembersQuery,
  useRoutingRulesQuery,
  useRoutingSettingsQuery,
  useSaveRoutingMemberMutation,
  useSaveRoutingRuleMutation,
  useSaveRoutingSettingsMutation,
  useSaveScoreRuleMutation,
  useScoreRulesQuery,
  type RoutingSettings,
  type SaveRoutingMemberInput,
  type SaveRoutingRuleInput,
  type SaveScoreRuleInput,
} from '@/api';
import { useUserOptions } from '@/shared/hooks/useUserOptions';

/** One save/delete pair, shaped the same for every list on the page. */
const crud = <TInput>(
  save: {
    isPending: boolean;
    error: Error | null;
    mutate: (input: TInput, options: { onSuccess: () => void }) => void;
  },
  remove: {
    isPending: boolean;
    error: Error | null;
    mutate: (id: string, options: { onSuccess: () => void }) => void;
  }
) => ({
  isSaving: save.isPending,
  saveError: save.error?.message,
  save: (input: TInput, onDone: () => void) =>
    save.mutate(input, { onSuccess: onDone }),
  isDeleting: remove.isPending,
  deleteError: remove.error?.message,
  remove: (id: string, onDone: () => void) =>
    remove.mutate(id, { onSuccess: onDone }),
});

export function useLeadRouting() {
  const settings = useRoutingSettingsQuery();
  const members = useRoutingMembersQuery();
  const rules = useRoutingRulesQuery();
  const scores = useScoreRulesQuery();
  const campaigns = useCampaignOptionsQuery();
  const users = useUserOptions();
  const saveSettings = useSaveRoutingSettingsMutation();

  return {
    isLoading: settings.isPending || members.isPending || rules.isPending,
    hasError: settings.isError || members.isError || rules.isError,
    users,
    campaignOptions: (campaigns.data?.items ?? []).map(campaign => ({
      value: campaign.id,
      label: campaign.name,
    })),
    settings: {
      data: settings.data,
      isSaving: saveSettings.isPending,
      saveError: saveSettings.error?.message,
      isSaved: saveSettings.isSuccess,
      save: (input: RoutingSettings) => saveSettings.mutate(input),
    },
    members: {
      items: members.data ?? [],
      ...crud<SaveRoutingMemberInput & { userId: string }>(
        useSaveRoutingMemberMutation(),
        useDeleteRoutingMemberMutation()
      ),
    },
    rules: {
      items: rules.data ?? [],
      ...crud<SaveRoutingRuleInput & { id?: string }>(
        useSaveRoutingRuleMutation(),
        useDeleteRoutingRuleMutation()
      ),
    },
    scores: {
      items: scores.data ?? [],
      ...crud<SaveScoreRuleInput & { id?: string }>(
        useSaveScoreRuleMutation(),
        useDeleteScoreRuleMutation()
      ),
    },
  };
}
