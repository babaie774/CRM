'use client';

import {
  useAppointmentRangeQuery,
  useDeleteAppointmentMutation,
  useAppointmentStatusMutation,
  useSaveAppointmentMutation,
  type Appointment,
  type AppointmentStatus,
} from '@/api';
import { useSession } from '@/shared/hooks/auth/useSession';
import { mutationState } from '@/shared/hooks/mutation-state';
import { useContactOptions } from '@/shared/hooks/useContactOptions';
import { useUrlState } from '@/shared/hooks/useUrlState';
import { useUserOptions } from '@/shared/hooks/useUserOptions';

const DAYS_IN_WEEK = 7;
const SATURDAY = 6;
const MS_IN_DAY = 86_400_000;

/** Saturday 00:00 local time of the week `offset` weeks from now (Iranian week). */
const weekStart = (offset: number): Date => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const sinceSaturday =
    (today.getDay() - SATURDAY + DAYS_IN_WEEK) % DAYS_IN_WEEK;
  return new Date(
    today.getTime() - (sinceSaturday - offset * DAYS_IN_WEEK) * MS_IN_DAY
  );
};

const sameDay = (a: Date, b: Date): boolean =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

export interface NewAppointmentInput {
  title: string;
  date: string;
  start: string;
  end: string;
  providerUserId: string;
  reminder: string;
  location: string;
  note: string;
}

const pad = (value: number) => String(value).padStart(2, '0');
const localDate = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const localTime = (date: Date) =>
  `${pad(date.getHours())}:${pad(date.getMinutes())}`;

/** An appointment back as form values, for editing (03.10). */
export const toFormInput = (item: Appointment): NewAppointmentInput => {
  const start = new Date(item.startsAt);
  return {
    title: item.title,
    date: localDate(start),
    start: localTime(start),
    end: localTime(new Date(item.endsAt)),
    providerUserId: item.providerUserId,
    reminder: item.reminderMinutes === null ? '' : String(item.reminderMinutes),
    location: item.location ?? '',
    note: item.note ?? '',
  };
};

export function useAppointmentWeek() {
  const session = useSession();
  const url = useUrlState();
  const offset = Number(url.get('week', '0')) || 0;
  const providerUserId = url.get('provider', '');
  const start = weekStart(offset);
  const end = new Date(start.getTime() + DAYS_IN_WEEK * MS_IN_DAY);
  const range = useAppointmentRangeQuery({
    from: start.toISOString(),
    to: end.toISOString(),
    providerUserId: providerUserId || undefined,
  });
  const save = useSaveAppointmentMutation();
  const remove = useDeleteAppointmentMutation();
  const status = useAppointmentStatusMutation();
  const contacts = useContactOptions();
  const providers = useUserOptions();
  const items = range.data ?? [];
  const now = new Date();

  const days = Array.from({ length: DAYS_IN_WEEK }, (_, index) => {
    const day = new Date(start.getTime() + index * MS_IN_DAY);
    return {
      date: day,
      items: items.filter(item => sameDay(new Date(item.startsAt), day)),
    };
  });

  return {
    offset,
    weekStart: start,
    weekEnd: new Date(end.getTime() - MS_IN_DAY),
    days,
    isLoading: range.isPending,
    hasError: range.isError,
    providerUserId,
    providers,
    contacts,
    setOffset: (value: number) => url.set({ week: value || undefined }),
    setProvider: (value: string) => url.set({ provider: value || undefined }),
    hasStarted: (item: Appointment) => new Date(item.startsAt) <= now,
    isBusy: status.isPending,
    actionError: status.error?.message,
    changeStatus: (id: string, value: AppointmentStatus) =>
      status.mutate({ id, status: value }),
    isSaving: save.isPending,
    saveError: save.error?.message,
    canDelete: session.isManager,
    remove: mutationState(remove),
    create: (input: NewAppointmentInput, onDone: () => void, id?: string) =>
      save.mutate(
        {
          id,
          title: input.title.trim(),
          startsAt: new Date(`${input.date}T${input.start}`).toISOString(),
          endsAt: new Date(`${input.date}T${input.end}`).toISOString(),
          providerUserId: input.providerUserId || undefined,
          contactId: contacts.selected?.value,
          location: input.location.trim() || undefined,
          note: input.note.trim() || undefined,
          reminderMinutes: input.reminder ? Number(input.reminder) : null,
        },
        { onSuccess: onDone }
      ),
  };
}
