'use client';

import {
  useClinicMembersQuery,
  useClinicServicesQuery,
  useClinicSettingsQuery,
  useRemoveMemberMutation,
  useSaveClinicSettingsMutation,
  useSaveMemberMutation,
  useSaveServiceMutation,
} from '@/api';
import { useSession } from '@/shared/hooks/auth/useSession';
import { mutationState } from '@/shared/hooks/mutation-state';
import { useUserOptions } from '@/shared/hooks/useUserOptions';

export function useClinicSettings() {
  const session = useSession();
  const settings = useClinicSettingsQuery();
  const members = useClinicMembersQuery();
  const services = useClinicServicesQuery();
  return {
    isManager: session.isManager,
    settings: settings.data,
    isLoading: settings.isPending,
    hasError: settings.isError,
    members: members.data ?? [],
    services: services.data ?? [],
    users: useUserOptions(),
    saveSettings: mutationState(useSaveClinicSettingsMutation()),
    saveMember: mutationState(useSaveMemberMutation()),
    removeMember: mutationState(useRemoveMemberMutation()),
    saveService: mutationState(useSaveServiceMutation()),
  };
}
