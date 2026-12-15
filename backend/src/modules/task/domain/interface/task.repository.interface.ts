import { Page, PageRequest } from '@modules/base/repository/domain/interface';

import { Task } from '../entity';
import { TaskPriority, TaskView } from '../enum';

export interface TaskListFilter {
  view: TaskView;
  now: Date;
  assigneeUserId?: string;
  contactId?: string;
  relatedType?: string;
  relatedId?: string;
  priority?: TaskPriority;
  search?: string;
}

export interface TaskSummary {
  todayCount: number;
  overdueCount: number;
  openCount: number;
  doneThisWeekCount: number;
  /** Tasks finished in the last 30 days: how many by the due time (07.13). */
  doneLastMonthCount: number;
  doneOnTimeLastMonthCount: number;
}

export interface TaskRepositoryPort {
  findPage(filter: TaskListFilter, page: PageRequest): Promise<Page<Task>>;
  findInRange(
    from: Date,
    to: Date,
    assigneeUserId: string | undefined,
    limit: number
  ): Promise<Task[]>;
  summarize(
    now: Date,
    assigneeUserId: string | undefined
  ): Promise<TaskSummary>;
  findById(id: string): Promise<Task | null>;
  create(values: Partial<Task>): Promise<Task>;
  save(task: Task): Promise<Task>;
  softDelete(id: string): Promise<void>;
  moveContact(fromId: string, toId: string): Promise<void>;
  /** Open tasks and their reminders move to another user (27.11). */
  reassignOpen(fromUserId: string, toUserId: string): Promise<number>;
}

export const TASK_REPOSITORY_TOKEN = Symbol('TASK_REPOSITORY_TOKEN');

/**
 * Background jobs only: these queries cross tenants on purpose and return
 * tenantId with every row, so the job sets the context per tenant
 * (multi-tenancy.mdc, queues and cron).
 */
export interface TaskJobRepositoryPort {
  findDueReminders(now: Date, limit: number): Promise<Task[]>;
  markReminderSent(ids: string[], at: Date): Promise<void>;
  findToEscalate(dueBefore: Date, limit: number): Promise<Task[]>;
  markEscalated(ids: string[], at: Date): Promise<void>;
}

export const TASK_JOB_REPOSITORY_TOKEN = Symbol('TASK_JOB_REPOSITORY_TOKEN');
