'use client';

import {
  useCreateInsuranceCheckMutation,
  useInsuranceChecksQuery,
  useInsuranceLinkQuery,
} from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';

/** Coverage checks of one patient, by bridge or typed by hand (28.14). */
export function useCoverage(contactId: string) {
  const link = useInsuranceLinkQuery();
  const checks = useInsuranceChecksQuery(contactId);
  const create = useCreateInsuranceCheckMutation();
  return {
    isManual: link.data?.mode !== 'http_json',
    checks: checks.data ?? [],
    isLoading: checks.isPending || link.isPending,
    hasError: checks.isError,
    create: mutationState(create),
  };
}

export type CoverageState = ReturnType<typeof useCoverage>;
