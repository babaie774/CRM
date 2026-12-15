'use client';

import { useResetGuidesMutation, useStartProgressQuery } from '@/api';
import { useSession } from '@/shared/hooks/auth/useSession';
import { mutationState } from '@/shared/hooks/mutation-state';

import type { StartStepKey } from './types';

/** Where each start step is done. */
export const STEP_LINKS: Record<StartStepKey, string> = {
  setup: '/settings/setup',
  users: '/settings/users',
  contacts: '/contacts',
  sms: '/messages',
  first_sale: '/invoices',
};

const MANAGER_STEPS: StartStepKey[] = ['setup', 'users'];

/** The getting-started checklist (15.15). */
export function useStartPage() {
  const session = useSession();
  const progress = useStartProgressQuery();
  const reset = useResetGuidesMutation();
  return {
    isLoading: progress.isPending,
    error: progress.error?.message,
    percent: progress.data?.percent ?? 0,
    steps: (progress.data?.steps ?? []).map(step => ({
      ...step,
      href:
        session.isManager || !MANAGER_STEPS.includes(step.step)
          ? STEP_LINKS[step.step]
          : null,
    })),
    resetGuides: { ...mutationState(reset), isDone: reset.isSuccess },
  };
}
