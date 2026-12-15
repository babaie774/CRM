'use client';

import { useAiSettingsQuery, useSaveAiSettingsMutation } from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';

export function useAiSettings() {
  const settings = useAiSettingsQuery();
  const save = useSaveAiSettingsMutation();
  return {
    settings: settings.data ?? null,
    isLoading: settings.isPending,
    hasError: settings.isError,
    isSaved: save.isSuccess,
    save: mutationState(save),
  };
}
