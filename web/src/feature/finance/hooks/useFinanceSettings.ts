'use client';

import { useFinanceSettingsQuery, useSaveFinanceSettingsMutation } from '@/api';
import { useSession } from '@/shared/hooks/auth/useSession';
import { mutationState } from '@/shared/hooks/mutation-state';

export function useFinanceSettings() {
  const session = useSession();
  const settings = useFinanceSettingsQuery();
  const save = useSaveFinanceSettingsMutation();
  return {
    settings: settings.data ?? null,
    isLoading: settings.isPending,
    hasError: settings.isError,
    canEdit: session.isOwner,
    isSaved: save.isSuccess,
    save: mutationState(save),
  };
}
