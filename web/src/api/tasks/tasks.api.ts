import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiPage } from '../http/request';
import { sendOrQueue } from '../offline/offline-sync';
import { useOutboxOwner } from '../offline/offline.api';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

export type TaskView =
  'today' | 'overdue' | 'upcoming' | 'open' | 'done' | 'all';
export type TaskPriority = 'low' | 'normal' | 'high' | 'urgent';
export type TaskStatus = 'open' | 'done' | 'cancelled';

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
  contactId?: string;
  description?: string;
}

export const TASKS_AREA = 'tasks';
const PAGE_LIMIT = 30;

export const useTaskListQuery = (filter: {
  view: TaskView;
  contactId?: string;
  page: number;
}) =>
  useTenantQuery([TASKS_AREA, 'list', filter], () =>
    apiPage<Task>('/tasks', { ...filter, limit: PAGE_LIMIT })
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
