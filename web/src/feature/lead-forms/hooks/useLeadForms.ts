'use client';

import { useSyncExternalStore } from 'react';

import {
  useCampaignOptionsQuery,
  useDeleteLeadFormMutation,
  useLeadFormsQuery,
  useRotateLeadFormMutation,
  useSaveLeadFormMutation,
  useUserOptionsQuery,
  type SaveLeadFormInput,
} from '@/api';

const noSubscribe = () => () => undefined;

/** The panel's own origin, read only in the browser (public links use it). */
const useOrigin = () =>
  useSyncExternalStore(
    noSubscribe,
    () => window.location.origin,
    () => ''
  );

export function useLeadForms() {
  const forms = useLeadFormsQuery();
  const campaigns = useCampaignOptionsQuery();
  const save = useSaveLeadFormMutation();
  const rotate = useRotateLeadFormMutation();
  const remove = useDeleteLeadFormMutation();
  const origin = useOrigin();
  const users = useUserOptionsQuery();

  return {
    forms: forms.data ?? [],
    isLoading: forms.isPending,
    hasError: forms.isError,
    campaignOptions: (campaigns.data?.items ?? []).map(campaign => ({
      value: campaign.id,
      label: campaign.name,
    })),
    users: users.data ?? [],
    publicUrl: (token: string) => `${origin}/f/${token}`,
    isSaving: save.isPending,
    saveError: save.error?.message,
    save: (input: SaveLeadFormInput & { id?: string }, onDone: () => void) =>
      save.mutate(input, { onSuccess: onDone }),
    isRotating: rotate.isPending,
    rotateError: rotate.error?.message,
    rotate: (id: string, onDone: () => void) =>
      rotate.mutate(id, { onSuccess: onDone }),
    isDeleting: remove.isPending,
    deleteError: remove.error?.message,
    remove: (id: string, onDone: () => void) =>
      remove.mutate(id, { onSuccess: onDone }),
  };
}
