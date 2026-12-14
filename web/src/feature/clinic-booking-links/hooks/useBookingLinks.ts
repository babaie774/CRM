'use client';

import { useState } from 'react';

import {
  useBookingLinkEventsQuery,
  useBookingLinksQuery,
  useClinicMembersQuery,
  useClinicServicesQuery,
  useDeleteBookingLinkMutation,
  useSaveBookingLinkMutation,
} from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';

/** Online booking sites linked to the clinic calendar (28.15). */
export function useBookingLinks() {
  const list = useBookingLinksQuery();
  const services = useClinicServicesQuery(true);
  const members = useClinicMembersQuery();
  const save = useSaveBookingLinkMutation();
  const remove = useDeleteBookingLinkMutation();
  return {
    links: list.data ?? [],
    isLoading: list.isPending,
    hasError: list.isError,
    services: (services.data ?? []).map(service => ({
      value: service.id,
      label: service.name,
    })),
    doctors: (members.data ?? [])
      .filter(member => member.role === 'doctor')
      .map(member => ({
        value: member.userId,
        label: member.userName ?? member.userId,
      })),
    origin: typeof window === 'undefined' ? '' : window.location.origin,
    save: mutationState(save),
    remove: mutationState(remove),
  };
}

export function useBookingLinkEvents(id: string) {
  const [page, setPage] = useState(1);
  const events = useBookingLinkEventsQuery(id, page);
  return {
    page,
    setPage,
    result: events.data,
    isLoading: events.isPending,
    hasError: events.isError,
  };
}

export type BookingLinksState = ReturnType<typeof useBookingLinks>;
