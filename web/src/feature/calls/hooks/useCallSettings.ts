'use client';

import {
  useCallSettingsQuery,
  useRotateCallTokenMutation,
  useSaveCallSettingsMutation,
  type SaveCallCenterSettingsInput,
} from '@/api';
import { useUserOptions } from '@/shared/hooks/useUserOptions';

export function useCallSettings() {
  const settings = useCallSettingsQuery();
  const save = useSaveCallSettingsMutation();
  const rotate = useRotateCallTokenMutation();
  return {
    settings: settings.data ?? null,
    isLoading: settings.isPending,
    hasError: settings.isError,
    users: useUserOptions(),
    isSaving: save.isPending,
    isSaved: save.isSuccess,
    saveError: save.error?.message,
    save: (input: SaveCallCenterSettingsInput) => save.mutate(input),
    isRotating: rotate.isPending,
    rotate: (onDone: () => void) =>
      rotate.mutate(undefined, { onSuccess: onDone }),
  };
}
