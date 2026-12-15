'use client';

import {
  useEducationSettingsQuery,
  useSaveEducationSettingsMutation,
} from '@/api';

import { mutationState } from '@/shared/hooks/mutation-state';

export function useEducationSettings() {
  const settings = useEducationSettingsQuery();
  const save = useSaveEducationSettingsMutation();
  return {
    settings: settings.data ?? null,
    isLoading: settings.isPending,
    hasError: settings.isError,
    isSaved: save.isSuccess,
    save: mutationState(save),
  };
}
