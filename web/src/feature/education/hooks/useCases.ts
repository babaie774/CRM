'use client';

import {
  useCasesQuery,
  useCreateCaseMutation,
  useEducationSettingsQuery,
  type CaseStatus,
  type CaseType,
} from '@/api';
import { useSession } from '@/shared/hooks/auth/useSession';
import { useUrlState } from '@/shared/hooks/useUrlState';
import { useUserOptions } from '@/shared/hooks/useUserOptions';

import {
  CASE_STATUS_LABELS,
  CASE_TYPE_LABELS,
} from '../constants/education-text';

import { mutationState } from '@/shared/hooks/mutation-state';

const pick = <T extends string>(
  value: string,
  labels: Record<T, string>
): T | undefined => (value in labels ? (value as T) : undefined);

export function useCases() {
  const url = useUrlState();
  const session = useSession();
  const filter = {
    page: Number(url.get('page', '1')) || 1,
    status: pick<CaseStatus>(url.get('status'), CASE_STATUS_LABELS),
    caseType: pick<CaseType>(url.get('type'), CASE_TYPE_LABELS),
  };
  const list = useCasesQuery(filter);
  const settings = useEducationSettingsQuery();
  return {
    filter,
    result: list.data,
    isLoading: list.isPending,
    hasError: list.isError,
    isManager: session.isManager,
    users: useUserOptions(),
    intakeTemplates: settings.data?.intakeTemplates ?? {},
    set: (changes: Record<string, string | undefined>) =>
      url.set({ ...changes, page: undefined }),
    setPage: (page: number) => url.set({ page }),
    create: mutationState(useCreateCaseMutation()),
  };
}
