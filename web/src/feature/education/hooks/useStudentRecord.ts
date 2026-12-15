'use client';

import {
  useAddGuardianMutation,
  useCasesQuery,
  useDailyReportsQuery,
  useDeleteExamMutation,
  useExamsQuery,
  useGuardianAccessMutation,
  useGuardiansQuery,
  usePlansQuery,
  useProgressReportsQuery,
  useRemoveGuardianMutation,
  useSaveExamMutation,
  useSaveProgressReportMutation,
  useSaveStudentProfileMutation,
  useStudentProfileQuery,
} from '@/api';

import { mutationState } from '@/shared/hooks/mutation-state';

export function useStudentRecord(contactId: string) {
  const profile = useStudentProfileQuery(contactId);
  return {
    profile: profile.data ?? null,
    isLoading: profile.isPending,
    hasError: profile.isError,
    exams: useExamsQuery(contactId).data ?? [],
    guardians: useGuardiansQuery(contactId).data ?? [],
    progress: useProgressReportsQuery(contactId).data ?? [],
    cases: useCasesQuery({ page: 1, contactId }).data?.items ?? [],
    plans: usePlansQuery({ page: 1, contactId }).data?.items ?? [],
    reports: useDailyReportsQuery({ page: 1, contactId }).data?.items ?? [],
    saveProfile: mutationState(useSaveStudentProfileMutation()),
    saveExam: mutationState(useSaveExamMutation()),
    deleteExam: mutationState(useDeleteExamMutation()),
    addGuardian: mutationState(useAddGuardianMutation()),
    guardianAccess: mutationState(useGuardianAccessMutation()),
    removeGuardian: mutationState(useRemoveGuardianMutation()),
    saveProgress: mutationState(useSaveProgressReportMutation()),
  };
}
