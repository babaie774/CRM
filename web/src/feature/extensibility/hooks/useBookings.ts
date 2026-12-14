'use client';

import {
  useBookingsQuery,
  useCancelResourceBookingMutation,
  useCreateResourceBookingMutation,
  useResourcesQuery,
  useSaveResourceMutation,
} from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';
import { useUrlState } from '@/shared/hooks/useUrlState';
import { useSession } from '@/shared/hooks/auth/useSession';
import { todayInputDate } from '@/shared/utils/format';

const DAY_MS = 86_400_000;

/** The day picked on the page, as an ISO window from local midnight. */
const dayWindow = (day: string) => {
  const start = new Date(`${day}T00:00:00`);
  return {
    from: start.toISOString(),
    to: new Date(start.getTime() + DAY_MS).toISOString(),
  };
};

export function useBookingsPage() {
  const url = useUrlState();
  const day = url.get('day', todayInputDate());
  const resources = useResourcesQuery();
  const bookings = useBookingsQuery(dayWindow(day));
  const create = useCreateResourceBookingMutation();
  const cancel = useCancelResourceBookingMutation();
  const saveResource = useSaveResourceMutation();
  const session = useSession();
  return {
    day,
    resources: resources.data ?? [],
    bookings: bookings.data ?? [],
    isLoading: resources.isPending || bookings.isPending,
    hasError: resources.isError || bookings.isError,
    isManager: session.isManager,
    myId: session.profile?.userId ?? '',
    create: mutationState(create),
    cancel: mutationState(cancel),
    saveResource: mutationState(saveResource),
    setDay: (value: string) => url.set({ day: value || undefined }),
  };
}
