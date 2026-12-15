import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiPage, apiSend } from '../http/request';
import { sendOrQueue } from '../offline/offline-sync';
import { useOutboxOwner } from '../offline/offline.api';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

export type TaskView =
  'today' | 'overdue' | 'upcoming' | 'open' | 'done' | 'all';
export type TaskPriority = 'low' | 'normal' | 'high' | 'urgent';
export type TaskStatus = 'open' | 'done' | 'cancelled';
export type TaskRecurrence = 'none' | 'daily' | 'weekly' | 'monthly';

export interface Task {
  id: string;
  title: string;
  description: string | null;
  dueAt: string;
  priority: TaskPriority;
  status: TaskStatus;
  isOverdue: boolean;
  assigneeName: string | null;
  contactId: string | null;
  contactName: string | null;
  resultNote: string | null;
  remindAt: string | null;
  assigneeUserId: string;
  relatedType: string | null;
  relatedId: string | null;
  recurrence: TaskRecurrence;
  completedAt: string | null;
  createdAt: string;
}

export interface TaskSummary {
  todayCount: number;
  overdueCount: number;
  openCount: number;
  doneThisWeekCount: number;
  onTimeRatePercent: number | null;
}

export interface SaveTaskInput {
  title: string;
  dueAt: string;
  priority: TaskPriority;
  contactId?: string | null;
  description?: string;
  remindAt?: string | null;
  assigneeUserId?: string;
  relatedType?: string;
  relatedId?: string;
  recurrence?: TaskRecurrence;
}

export const TASKS_AREA = 'tasks';
const PAGE_LIMIT = 30;

export interface TaskListFilter {
  view: TaskView;
  contactId?: string;
  assigneeUserId?: string;
  priority?: TaskPriority;
  search?: string;
  page: number;
}

export const useTaskListQuery = (filter: TaskListFilter) =>
  useTenantQuery([TASKS_AREA, 'list', filter], () =>
    apiPage<Task>('/tasks', { ...filter, limit: PAGE_LIMIT })
  );

export const useTaskQuery = (id: string) =>
  useTenantQuery([TASKS_AREA, 'one', id], () => apiGet<Task>(`/tasks/${id}`));

/** Tasks due between two moments, for the day and week calendar (07.04). */
export const useTaskCalendarQuery = (range: {
  from: string;
  to: string;
  assigneeUserId?: string;
}) =>
  useTenantQuery([TASKS_AREA, 'calendar', range], () =>
    apiGet<Task[]>('/tasks/calendar', range)
  );

export const useTaskSummaryQuery = () =>
  useTenantQuery([TASKS_AREA, 'summary'], () =>
    apiGet<TaskSummary>('/tasks/summary')
  );

export const useSaveTaskMutation = () => {
  const client = useQueryClient();
  const owner = useOutboxOwner();
  return useMutation({
    // Runs offline too: the change is kept in the outbox (15.14).
    networkMode: 'always',
    mutationFn: (input: SaveTaskInput) =>
      sendOrQueue<Task>(owner, {
        kind: 'task',
        label: input.title,
        method: 'POST',
        path: '/tasks',
        body: input,
      }),
    onSuccess: () => invalidateAreas(client, [TASKS_AREA]),
  });
};

export const useCompleteTaskMutation = () => {
  const client = useQueryClient();
  const owner = useOutboxOwner();
  return useMutation({
    // Runs offline too: the change is kept in the outbox (15.14).
    networkMode: 'always',
    mutationFn: (input: { id: string; resultNote?: string; title?: string }) =>
      sendOrQueue<Task>(owner, {
        kind: 'task',
        label: input.title ?? input.resultNote ?? '',
        method: 'POST',
        path: `/tasks/${input.id}/complete`,
        body: { resultNote: input.resultNote },
      }),
    onSuccess: () => invalidateAreas(client, [TASKS_AREA]),
  });
};

const useTaskChange = <T, R>(run: (input: T) => Promise<R>) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: run,
    onSuccess: () => invalidateAreas(client, [TASKS_AREA]),
  });
};

/** Edit or reassign a task (07.07): the new assignee is notified. */
export const useUpdateTaskMutation = () =>
  useTaskChange((input: SaveTaskInput & { id: string }) => {
    const { id, ...body } = input;
    return apiSend<Task>('PUT', `/tasks/${id}`, body);
  });

export const useCancelTaskMutation = () =>
  useTaskChange((id: string) => apiSend<Task>('POST', `/tasks/${id}/cancel`));

export const useReopenTaskMutation = () =>
  useTaskChange((id: string) => apiSend<Task>('POST', `/tasks/${id}/reopen`));

export const useDeleteTaskMutation = () =>
  useTaskChange((id: string) => apiSend<null>('DELETE', `/tasks/${id}`));
