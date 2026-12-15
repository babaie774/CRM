import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiPage, apiSend } from '../http/request';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

export type BookingLinkKind = 'paziresh24' | 'nobat' | 'other';
export type BookingLinkEventStatus =
  'booked' | 'cancelled' | 'duplicate' | 'failed';

export interface BookingLinkDoctor {
  /** The doctor's id on the booking site. */
  ref: string;
  userId: string;
}

/** Tehran time; weekdays 0 (Sunday) to 6 (Saturday). */
export interface BookingLinkHours {
  weekdays: number[];
  dayStart: string;
  dayEnd: string;
  daysAhead: number;
}

export interface BookingLink {
  id: string;
  name: string;
  kind: BookingLinkKind;
  /** After the site origin. */
  bookingsPath: string;
  slotsPath: string;
  isActive: boolean;
  serviceId: string;
  doctors: BookingLinkDoctor[];
  hours: BookingLinkHours;
  bookingCount: number;
  lastReceivedAt: string | null;
  lastPulledAt: string | null;
  lastError: string | null;
  hasSharedSecret: boolean;
  createdAt: string;
}

/** The secret is write-only: left out keeps the saved one. */
export interface SaveBookingLinkInput {
  name: string;
  kind: BookingLinkKind;
  isActive: boolean;
  serviceId: string;
  doctors: BookingLinkDoctor[];
  hours: BookingLinkHours;
  sharedSecret?: string;
}

export interface BookingLinkEvent {
  id: string;
  externalId: string;
  status: BookingLinkEventStatus;
  bookingId: string | null;
  contactName: string | null;
  startsAt: string | null;
  error: string | null;
  createdAt: string;
  updatedAt: string;
}

const BOOKING_LINKS_AREA = 'clinic-booking-links';

export const useBookingLinksQuery = () =>
  useTenantQuery([BOOKING_LINKS_AREA, 'list'], () =>
    apiGet<BookingLink[]>('/clinic/booking-links')
  );

export const useBookingLinkEventsQuery = (id: string, page: number) =>
  useTenantQuery([BOOKING_LINKS_AREA, 'events', id, page], () =>
    apiPage<BookingLinkEvent>(`/clinic/booking-links/${id}/events`, {
      page,
      limit: 10,
    })
  );

export const useSaveBookingLinkMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: { id?: string; body: SaveBookingLinkInput }) =>
      input.id
        ? apiSend<BookingLink>(
            'PUT',
            `/clinic/booking-links/${input.id}`,
            input.body
          )
        : apiSend<BookingLink>('POST', '/clinic/booking-links', input.body),
    onSuccess: () => invalidateAreas(client, [BOOKING_LINKS_AREA]),
  });
};

export const useDeleteBookingLinkMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiSend<null>('DELETE', `/clinic/booking-links/${id}`),
    onSuccess: () => invalidateAreas(client, [BOOKING_LINKS_AREA]),
  });
};
