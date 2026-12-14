'use client';

import {
  useCompleteTaskMutation,
  useSaveTaskMutation,
  useTaskListQuery,
  type TaskPriority,
  type TaskView,
} from '@/api';
import { useUrlState } from '@/shared/hooks/useUrlState';

import { VIEW_TABS } from '../constants/tasks-text';

const DEFAULT_VIEW: TaskView = 'today';

const isView = (value: string): value is TaskView =>
  VIEW_TABS.some(tab => tab.view === value);

export function useTasks() {
  const url = useUrlState();
  const viewParam = url.get('view', DEFAULT_VIEW);
  const view = isView(viewParam) ? viewParam : DEFAULT_VIEW;
  const page = Number(url.get('page', '1')) || 1;
  const list = useTaskListQuery({ view, page });
  const complete = useCompleteTaskMutation();
  const create = useSaveTaskMutation();

  return {
    view,
    page,
    result: list.data,
    isLoading: list.isPending,
    hasError: list.isError,
    setView: (value: TaskView) => url.set({ view: value, page: undefined }),
    setPage: (value: number) => url.set({ page: value }),
    isCompleting: complete.isPending,
    completeError: complete.error?.message,
    completeTask: (id: string, resultNote: string, onDone: () => void) =>
      complete.mutate(
        { id, resultNote: resultNote.trim() || undefined },
        { onSuccess: onDone }
      ),
    isCreating: create.isPending,
    createError: create.error?.message,
    createTask: (
      input: {
        title: string;
        dueAt: string;
        priority: TaskPriority;
        description: string;
      },
      onDone: () => void
    ) =>
      create.mutate(
        {
          title: input.title.trim(),
          dueAt: new Date(input.dueAt).toISOString(),
          priority: input.priority,
          description: input.description.trim() || undefined,
        },
        { onSuccess: onDone }
      ),
  };
}
