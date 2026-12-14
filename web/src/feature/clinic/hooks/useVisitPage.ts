'use client';

import {
  useClinicSettingsQuery,
  useCreateReferralMutation,
  useFinishVisitMutation,
  useSaveRecordMutation,
  useVisitQuery,
  useVisitRecordQuery,
  useVisitStepMutation,
} from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';

import { useClinicStaff } from './useClinicStaff';

export function useVisitPage(id: string) {
  const staff = useClinicStaff();
  const visit = useVisitQuery(id);
  const record = useVisitRecordQuery(id, staff.canSeeClinical);
  const settings = useClinicSettingsQuery();
  const row = visit.data;
  const isMine = Boolean(row && row.doctorUserId === staff.myUserId);
  return {
    staff,
    visit: row,
    isLoading: visit.isPending,
    hasError: visit.isError,
    record: record.data ?? null,
    isRecordLoading: staff.canSeeClinical && record.isPending,
    service: staff.services.find(item => item.id === row?.serviceId) ?? null,
    isMine,
    isConfidentialDefault: Boolean(settings.data?.isConfidentialDefault),
    isOpen: row?.status === 'in_visit',
    saveRecord: mutationState(useSaveRecordMutation()),
    finish: mutationState(useFinishVisitMutation()),
    refer: mutationState(useCreateReferralMutation()),
    step: mutationState(useVisitStepMutation()),
  };
}
