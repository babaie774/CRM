'use client';

import { useAppointmentRangeQuery, useTaskCalendarQuery } from '@/api';
import { useUrlState } from '@/shared/hooks/useUrlState';
import { useUserOptions } from '@/shared/hooks/useUserOptions';

import type { Appointment, Task } from './types';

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

export type CalendarEntry =
  | { kind: 'task'; at: string; task: Task }
  | { kind: 'appointment'; at: string; appointment: Appointment };

/** Tasks and appointments of one week, day by day (07.04). */
export function useTaskCalendar() {
  const url = useUrlState();
  const offset = Number(url.get('week', '0')) || 0;
  const assigneeUserId = url.get('assignee') || undefined;
  const start = weekStart(offset);
  const end = new Date(start.getTime() + DAYS_IN_WEEK * MS_IN_DAY);
  const range = { from: start.toISOString(), to: end.toISOString() };
  const tasks = useTaskCalendarQuery({ ...range, assigneeUserId });
  const appointments = useAppointmentRangeQuery({
    ...range,
    providerUserId: assigneeUserId,
  });
  const assignees = useUserOptions();

  const entries: CalendarEntry[] = [
    ...(tasks.data ?? [])
      .filter(task => task.status !== 'cancelled')
      .map(task => ({ kind: 'task' as const, at: task.dueAt, task })),
    ...(appointments.data ?? [])
      .filter(item => item.status !== 'cancelled')
      .map(item => ({
        kind: 'appointment' as const,
        at: item.startsAt,
        appointment: item,
      })),
  ].sort((a, b) => a.at.localeCompare(b.at));

  const days = Array.from({ length: DAYS_IN_WEEK }, (_, index) => {
    const day = new Date(start.getTime() + index * MS_IN_DAY);
    return {
      date: day,
      isToday: sameDay(day, new Date()),
      entries: entries.filter(entry => sameDay(new Date(entry.at), day)),
    };
  });

  return {
    offset,
    weekStart: start,
    weekEnd: new Date(end.getTime() - MS_IN_DAY),
    days,
    isLoading: tasks.isPending,
    hasError: tasks.isError,
    assigneeUserId: assigneeUserId ?? '',
    assignees,
    setOffset: (value: number) => url.set({ week: value || undefined }),
    setAssignee: (value: string) => url.set({ assignee: value || undefined }),
  };
}
