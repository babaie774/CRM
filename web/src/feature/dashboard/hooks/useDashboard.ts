'use client';

import {
  useCompleteTaskMutation,
  useInvoiceSummaryQuery,
  useTaskListQuery,
  useTaskSummaryQuery,
} from '@/api';

export function useDashboard() {
  const taskSummary = useTaskSummaryQuery();
  const invoiceSummary = useInvoiceSummaryQuery();
  const todayTasks = useTaskListQuery({ view: 'today', page: 1 });
  const complete = useCompleteTaskMutation();

  return {
    taskSummary: taskSummary.data,
    invoiceSummary: invoiceSummary.data,
    todayTasks: todayTasks.data?.items ?? [],
    isLoading: taskSummary.isPending || invoiceSummary.isPending,
    hasError: taskSummary.isError || invoiceSummary.isError,
    completingId: complete.isPending ? complete.variables?.id : undefined,
    completeTask: (id: string) => complete.mutate({ id }),
  };
}
