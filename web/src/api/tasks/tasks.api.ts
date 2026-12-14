import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiPage, apiSend } from '../http/request';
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
  return useMutation({
    mutationFn: (input: SaveTaskInput) =>
      apiSend<Task>('POST', '/tasks', input),
    onSuccess: () => invalidateAreas(client, [TASKS_AREA]),
  });
};

export const useCompleteTaskMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: { id: string; resultNote?: string }) =>
      apiSend<Task>('POST', `/tasks/${input.id}/complete`, {
        resultNote: input.resultNote,
      }),
    onSuccess: () => invalidateAreas(client, [TASKS_AREA]),
  });
};
