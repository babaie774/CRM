'use client';

import {
  useCheckInMutation,
  useClinicQueueQuery,
  useVisitStepMutation,
} from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';
import { useUrlState } from '@/shared/hooks/useUrlState';
import { todayInputDate } from '@/shared/utils/format';

import { useClinicStaff } from './useClinicStaff';

/** A doctor always gets their own queue (28.02); reception picks a doctor or all. */
export function useClinicQueue() {
  const url = useUrlState();
  const staff = useClinicStaff();
  const day = url.get('day');
  const doctor = url.get('doctor');
  const queue = useClinicQueueQuery({
    day: day || undefined,
    doctorUserId: !staff.isDoctor && doctor ? doctor : undefined,
  });
  return {
    staff,
    day: day || todayInputDate(),
    doctor,
    rows: queue.data ?? [],
    isLoading: queue.isPending,
    hasError: queue.isError,
    setDay: (value: string) =>
      url.set({ day: value && value !== todayInputDate() ? value : undefined }),
    setDoctor: (value: string) => url.set({ doctor: value || undefined }),
    checkIn: mutationState(useCheckInMutation()),
    step: mutationState(useVisitStepMutation()),
  };
}
