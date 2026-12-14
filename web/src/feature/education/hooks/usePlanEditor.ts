'use client';

import {
  useCreatePlanMutation,
  useEducationSettingsQuery,
  usePlanQuery,
  usePlanStepMutation,
  useReviewPlanMutation,
  useUpdatePlanMutation,
} from '@/api';
import { useSession } from '@/shared/hooks/auth/useSession';
import { useContactOptions } from '@/shared/hooks/useContactOptions';

import { mutationState } from '@/shared/hooks/mutation-state';

export function usePlanEditor(id: string | null) {
  const session = useSession();
  const plan = usePlanQuery(id);
  const settings = useEducationSettingsQuery();
  return {
    plan: id ? (plan.data ?? null) : null,
    isLoading: Boolean(id) && plan.isPending,
    hasError: Boolean(id) && plan.isError,
    isManager: session.isManager,
    isReviewRequired: settings.data?.isPlanReviewRequired ?? false,
    templates: settings.data?.planTemplates ?? [],
    contacts: useContactOptions(),
    create: mutationState(useCreatePlanMutation()),
    update: mutationState(useUpdatePlanMutation()),
    step: mutationState(usePlanStepMutation()),
    review: mutationState(useReviewPlanMutation()),
  };
}
