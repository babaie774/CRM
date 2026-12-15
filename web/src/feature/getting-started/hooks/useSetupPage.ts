'use client';

import {
  useInstallSetupMutation,
  useRemoveSamplesMutation,
  useSetupIndustriesQuery,
} from '@/api';
import { useSession } from '@/shared/hooks/auth/useSession';
import { mutationState } from '@/shared/hooks/mutation-state';

/** Ready-made setups per business (11.10, 11.13, 23.01, 23.05). */
export function useSetupPage() {
  const session = useSession();
  const industries = useSetupIndustriesQuery(session.isManager);
  const install = useInstallSetupMutation();
  const remove = useRemoveSamplesMutation();
  const items = industries.data ?? [];
  const hasSamples = items.some(
    item =>
      item.install &&
      item.install.sampleCount > 0 &&
      !item.install.samplesRemovedAt
  );
  return {
    isManager: session.isManager,
    isLoading: industries.isPending,
    error: industries.error?.message,
    items,
    install: {
      ...mutationState(install),
      industry: install.isPending ? install.variables?.industry : undefined,
    },
    hasSamples,
    remove: { ...mutationState(remove), removed: remove.data?.removed },
  };
}

export type SetupPageState = ReturnType<typeof useSetupPage>;
