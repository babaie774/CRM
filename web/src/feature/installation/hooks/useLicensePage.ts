'use client';

import {
  useActivateModuleMutation,
  useInstallationQuery,
  useLicenseStatusQuery,
  useUploadLicenseMutation,
} from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';

/** The license page of a customer's own server (23.12–23.14). */
export function useLicensePage() {
  const installation = useInstallationQuery();
  const isOnPrem = installation.data?.mode === 'onprem';
  const status = useLicenseStatusQuery(isOnPrem);
  return {
    isLoading: installation.isPending || (isOnPrem && status.isPending),
    hasError: installation.isError || status.isError,
    status: status.data ?? null,
    isCloud: installation.data?.mode === 'cloud',
    upload: mutationState(useUploadLicenseMutation()),
    activate: mutationState(useActivateModuleMutation()),
  };
}

export type LicensePageState = ReturnType<typeof useLicensePage>;
