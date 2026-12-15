'use client';

import {
  useAddServiceMutation,
  useCaseActionMutation,
  useCaseChecklistMutation,
  useCaseEventsQuery,
  useCaseGoalsQuery,
  useCaseQuery,
  useCaseServicesQuery,
  useCaseUsageQuery,
  useEducationSettingsQuery,
  useSaveGoalMutation,
  useUpdateCaseMutation,
} from '@/api';
import { useSession } from '@/shared/hooks/auth/useSession';
import { useUserOptions } from '@/shared/hooks/useUserOptions';

import { mutationState } from '@/shared/hooks/mutation-state';

export function useCaseDetail(id: string) {
  const session = useSession();
  const file = useCaseQuery(id);
  const settings = useEducationSettingsQuery();
  return {
    file: file.data ?? null,
    isLoading: file.isPending,
    hasError: file.isError,
    isManager: session.isManager,
    users: useUserOptions(),
    checklistItems: settings.data?.checklistItems ?? [],
    events: useCaseEventsQuery(id).data ?? [],
    services: useCaseServicesQuery(id).data ?? [],
    usage: useCaseUsageQuery(id).data ?? [],
    goals: useCaseGoalsQuery(id).data ?? [],
    action: mutationState(useCaseActionMutation()),
    update: mutationState(useUpdateCaseMutation()),
    checklist: mutationState(useCaseChecklistMutation()),
    addService: mutationState(useAddServiceMutation()),
    saveGoal: mutationState(useSaveGoalMutation()),
  };
}
