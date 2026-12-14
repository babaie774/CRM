'use client';

import {
  useLocaleOptionsQuery,
  useMyLocaleQuery,
  useOrganizationLocaleQuery,
  useSaveMyLocaleMutation,
  useSaveOrganizationLocaleMutation,
} from '@/api';
import { useSession } from '@/shared/hooks/auth/useSession';
import { mutationState } from '@/shared/hooks/mutation-state';

/** The business settings (managers) and the user's own choice (23.10). */
export function useLanguageSettings() {
  const session = useSession();
  const options = useLocaleOptionsQuery();
  const mine = useMyLocaleQuery();
  const organization = useOrganizationLocaleQuery(session.isManager);
  return {
    isManager: session.isManager,
    options: options.data ?? null,
    mine: mine.data ?? null,
    organization: organization.data ?? null,
    isLoading: options.isPending || mine.isPending,
    hasError: options.isError || mine.isError,
    saveOrganization: mutationState(useSaveOrganizationLocaleMutation()),
    saveMine: mutationState(useSaveMyLocaleMutation()),
  };
}

export type LanguageSettingsState = ReturnType<typeof useLanguageSettings>;
