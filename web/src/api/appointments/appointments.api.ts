import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiSend } from '../http/request';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

export type AppointmentStatus =
  'booked' | 'confirmed' | 'attended' | 'no_show' | 'cancelled';

export interface Appointment {
  id: string;
  title: string;
  startsAt: string;
  endsAt: string;
  status: AppointmentStatus;
  providerUserId: string;
  providerName: string | null;
  contactId: string | null;
  contactName: string | null;
  location: string | null;
  note: string | null;
  reminderMinutes: number | null;
  reminderSentAt: string | null;
}

export interface SaveAppointmentInput {
  title: string;
  startsAt: string;
  endsAt: string;
  providerUserId?: string;
  contactId?: string;
  location?: string;
  note?: string;
  reminderMinutes: number | null;
}

export const APPOINTMENTS_AREA = 'appointments';

export const useAppointmentRangeQuery = (filter: {
  from: string;
  to: string;
  providerUserId?: string;
}) =>
  useTenantQuery([APPOINTMENTS_AREA, 'range', filter], () =>
    apiGet<Appointment[]>('/appointments', filter)
  );

export const useSaveAppointmentMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: SaveAppointmentInput & { id?: string }) =>
      input.id
        ? apiSend<Appointment>('PUT', `/appointments/${input.id}`, {
            ...input,
            id: undefined,
          })
        : apiSend<Appointment>('POST', '/appointments', input),
    onSuccess: () => invalidateAreas(client, [APPOINTMENTS_AREA]),
  });
};

export const useAppointmentStatusMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: { id: string; status: AppointmentStatus }) =>
      apiSend<Appointment>('POST', `/appointments/${input.id}/status`, {
        status: input.status,
      }),
    onSuccess: () => invalidateAreas(client, [APPOINTMENTS_AREA]),
  });
};

/** Managers only. */
export const useDeleteAppointmentMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiSend<null>('DELETE', `/appointments/${id}`),
    onSuccess: () => invalidateAreas(client, [APPOINTMENTS_AREA]),
  });
};
