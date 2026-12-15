'use client';

import {
  useAddWaitlistMutation,
  useCancelBookingMutation,
  useCheckInBookingMutation,
  useClinicBookingsQuery,
  useCreateBookingMutation,
  useDepositMutation,
  useNoShowMutation,
  useRemoveWaitlistMutation,
  useRescheduleMutation,
  useWaitlistQuery,
} from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';
import { useUrlState } from '@/shared/hooks/useUrlState';
import { todayInputDate } from '@/shared/utils/format';

import { useClinicStaff } from './useClinicStaff';

const WEEK_DAYS = 7;

/** Local midnight of a YYYY-MM-DD day, plus some days, as ISO. */
const dayStart = (day: string, plusDays = 0): string => {
  const value = new Date(`${day}T00:00:00`);
  value.setDate(value.getDate() + plusDays);
  return value.toISOString();
};

export function useClinicBookings() {
  const url = useUrlState();
  const from = url.get('from', todayInputDate());
  const bookings = useClinicBookingsQuery({
    from: dayStart(from),
    to: dayStart(from, WEEK_DAYS),
  });
  const waitlist = useWaitlistQuery();
  return {
    staff: useClinicStaff(),
    from,
    setFrom: (value: string) => url.set({ from: value || undefined }),
    rows: bookings.data ?? [],
    isLoading: bookings.isPending,
    hasError: bookings.isError,
    waitlist: (waitlist.data ?? []).filter(
      row => row.status === 'waiting' || row.status === 'offered'
    ),
    create: mutationState(useCreateBookingMutation()),
    deposit: mutationState(useDepositMutation()),
    reschedule: mutationState(useRescheduleMutation()),
    cancel: mutationState(useCancelBookingMutation()),
    noShow: mutationState(useNoShowMutation()),
    arrive: mutationState(useCheckInBookingMutation()),
    addWaitlist: mutationState(useAddWaitlistMutation()),
    removeWaitlist: mutationState(useRemoveWaitlistMutation()),
  };
}

export type ClinicBookingsPageState = ReturnType<typeof useClinicBookings>;
