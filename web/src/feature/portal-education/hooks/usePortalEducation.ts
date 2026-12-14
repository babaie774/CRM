'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import {
  ApiError,
  usePortalChangeRequestMutation,
  usePortalPlanMarkMutation,
  usePortalPlansQuery,
  usePortalProgressQuery,
  usePortalReportsQuery,
  usePortalRequestsQuery,
  usePortalSaveReportMutation,
  usePortalServicesQuery,
  usePortalStudentsQuery,
} from '@/api';

import { PORTAL_EDU_PATHS } from '../constants/portal-education-text';

const UNAUTHORIZED = 401;

export function usePortalEducation() {
  const router = useRouter();
  const students = usePortalStudentsQuery();
  const [picked, setPicked] = useState('');
  const list = students.data ?? [];
  const student =
    list.find(item => item.contactId === picked) ?? list[0] ?? null;
  const id = student?.contactId ?? '';
  const isSignedOut =
    students.error instanceof ApiError &&
    students.error.status === UNAUTHORIZED;

  useEffect(() => {
    if (isSignedOut) router.replace(PORTAL_EDU_PATHS.LOGIN);
  }, [isSignedOut, router]);

  const plans = usePortalPlansQuery(id, Boolean(student?.canSeePlans));
  const reports = usePortalReportsQuery(id, Boolean(student?.canSeeReports));
  const progress = usePortalProgressQuery(id, Boolean(student?.canSeeProgress));
  const services = usePortalServicesQuery(id, Boolean(student?.canSeeServices));
  const mark = usePortalPlanMarkMutation();
  const save = usePortalSaveReportMutation();
  const ask = usePortalChangeRequestMutation();

  return {
    students: list,
    student,
    pick: setPicked,
    isLoading: students.isPending || isSignedOut,
    hasError: students.isError && !isSignedOut,
    plans: plans.data ?? [],
    reports: reports.data ?? [],
    progress: progress.data ?? [],
    services: services.data ?? [],
    requests: usePortalRequestsQuery().data ?? [],
    mark: {
      isBusy: mark.isPending,
      run: (planId: string, isAcknowledged: boolean) =>
        mark.mutate({ id: planId, isAcknowledged }),
    },
    saveReport: save,
    askChange: ask,
  };
}
