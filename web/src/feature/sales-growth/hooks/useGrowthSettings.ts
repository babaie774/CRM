'use client';

import {
  useGrowthSettingsQuery,
  useSaveGrowthSettingsMutation,
  type GrowthSettings,
} from '@/api';

export function useGrowthSettings() {
  const settings = useGrowthSettingsQuery();
  const save = useSaveGrowthSettingsMutation();
  return {
    settings: settings.data ?? null,
    isLoading: settings.isPending,
    hasError: settings.isError,
    isSaving: save.isPending,
    isSaved: save.isSuccess,
    saveError: save.error?.message,
    save: (input: GrowthSettings) => save.mutate(input),
  };
}
