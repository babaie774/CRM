'use client';

import {
  useAddCampaignCostMutation,
  useCampaignCostsQuery,
  useCampaignQuery,
  useDeleteCampaignCostMutation,
  useDeleteCampaignMutation,
  useSaveCampaignMutation,
  type SaveCampaignInput,
} from '@/api';
import { useSession } from '@/shared/hooks/auth/useSession';
import { tomansToRials } from '@/shared/utils/format';

export function useCampaignDetail(id: string) {
  const session = useSession();
  const campaign = useCampaignQuery(id);
  const costs = useCampaignCostsQuery(id);
  const save = useSaveCampaignMutation();
  const remove = useDeleteCampaignMutation();
  const addCost = useAddCampaignCostMutation();
  const removeCost = useDeleteCampaignCostMutation();

  return {
    campaign: campaign.data,
    costs: costs.data ?? [],
    isLoading: campaign.isPending,
    hasError: campaign.isError,
    isManager: session.isManager,
    isSaving: save.isPending,
    saveError: save.error?.message,
    save: (input: SaveCampaignInput, onDone: () => void) =>
      save.mutate({ ...input, id }, { onSuccess: onDone }),
    isDeleting: remove.isPending,
    deleteError: remove.error?.message,
    remove: (onDone: () => void) => remove.mutate(id, { onSuccess: onDone }),
    isAddingCost: addCost.isPending,
    costError: addCost.error?.message ?? removeCost.error?.message,
    addCost: (
      input: { amountTomans: number; spentOn: string; note: string },
      onDone: () => void
    ) =>
      addCost.mutate(
        {
          campaignId: id,
          amount: tomansToRials(input.amountTomans),
          spentOn: input.spentOn,
          note: input.note.trim() || undefined,
        },
        { onSuccess: onDone }
      ),
    removingCostId: removeCost.isPending
      ? removeCost.variables?.costId
      : undefined,
    removeCost: (costId: string) =>
      removeCost.mutate({ campaignId: id, costId }),
  };
}
