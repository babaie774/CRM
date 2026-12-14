'use client';

import {
  useAccessLogQuery,
  useAddConsentMutation,
  usePatientFileQuery,
  usePatientWalletQuery,
  useWalletEntryMutation,
} from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';

import { useClinicStaff } from './useClinicStaff';

export function usePatientFile(contactId: string) {
  const staff = useClinicStaff();
  const file = usePatientFileQuery(contactId);
  const wallet = usePatientWalletQuery(contactId);
  const log = useAccessLogQuery(contactId, staff.isManager);
  return {
    staff,
    file: file.data,
    isLoading: file.isPending,
    hasError: file.isError,
    wallet: wallet.data,
    accessLog: log.data ?? [],
    addConsent: mutationState(useAddConsentMutation()),
    walletEntry: mutationState(useWalletEntryMutation()),
  };
}
