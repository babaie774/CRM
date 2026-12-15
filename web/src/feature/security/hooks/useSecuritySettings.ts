'use client';

import {
  useSaveSecurityPolicyMutation,
  useSecurityPolicyQuery,
  useTwoFactorDisableMutation,
  useTwoFactorEnableMutation,
  useTwoFactorSetupMutation,
  useTwoFactorStatusQuery,
} from '@/api';
import { useSession } from '@/shared/hooks/auth/useSession';
import { mutationState } from '@/shared/hooks/mutation-state';

/** The user's own two-step sign-in (12.09) and the organization rules (12.11). */
export function useSecuritySettings() {
  const session = useSession();
  const status = useTwoFactorStatusQuery();
  const policy = useSecurityPolicyQuery(session.isManager);
  const setup = useTwoFactorSetupMutation();
  return {
    isManager: session.isManager,
    isOwner: session.isOwner,
    status: status.data ?? null,
    policy: policy.data ?? null,
    isLoading: status.isPending,
    hasError: status.isError,
    setup: {
      secret: setup.data ?? null,
      isBusy: setup.isPending,
      error: setup.error?.message,
      start: () => setup.mutate(),
      reset: () => setup.reset(),
    },
    enable: mutationState(useTwoFactorEnableMutation()),
    disable: mutationState(useTwoFactorDisableMutation()),
    savePolicy: mutationState(useSaveSecurityPolicyMutation()),
  };
}

export type SecuritySettingsState = ReturnType<typeof useSecuritySettings>;

/** Shown in the panel while the organization asks this user to turn it on. */
export function useTwoFactorReminder() {
  const status = useTwoFactorStatusQuery();
  return Boolean(status.data?.isRequired && !status.data.isEnabled);
}
