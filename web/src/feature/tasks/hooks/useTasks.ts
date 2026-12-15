'use client';

import { useCompleteTaskMutation, useTaskListQuery } from '@/api';
import { useUrlState } from '@/shared/hooks/useUrlState';
import { useUserOptions } from '@/shared/hooks/useUserOptions';

import { PRIORITY_LABELS, VIEW_TABS } from '../constants/tasks-text';
import type { TaskPriority, TaskView } from './types';

const DEFAULT_VIEW: TaskView = 'today';

const isView = (value: string): value is TaskView =>
  VIEW_TABS.some(tab => tab.view === value);

const isPriority = (value: string): value is TaskPriority =>
  value in PRIORITY_LABELS;

export function useTasks() {
  const url = useUrlState();
  const viewParam = url.get('view', DEFAULT_VIEW);
  const view = isView(viewParam) ? viewParam : DEFAULT_VIEW;
  const page = Number(url.get('page', '1')) || 1;
  const priorityParam = url.get('priority');
  const filter = {
    assigneeUserId: url.get('assignee') || undefined,
    priority: isPriority(priorityParam) ? priorityParam : undefined,
    search: url.get('q') || undefined,
  };
  const list = useTaskListQuery({ view, page, ...filter });
  const complete = useCompleteTaskMutation();
  const assignees = useUserOptions();

  return {
    view,
    page,
    filter,
    assignees,
    result: list.data,
    isLoading: list.isPending,
    hasError: list.isError,
    setView: (value: TaskView) => url.set({ view: value, page: undefined }),
    setFilter: (changes: Record<string, string | undefined>) =>
      url.set({ ...changes, page: undefined }),
    setPage: (value: number) => url.set({ page: value }),
    isCompleting: complete.isPending,
    completeError: complete.error?.message,
    completeTask: (id: string, resultNote: string, onDone: () => void) =>
      complete.mutate(
        { id, resultNote: resultNote.trim() || undefined },
        { onSuccess: onDone }
      ),
  };
}
