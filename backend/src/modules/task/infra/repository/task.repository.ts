import { AccessSection } from '@modules/base/auth/domain/enum';
import { Page, PageRequest } from '@modules/base/repository/domain/interface';
import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';

import { Task } from '../../domain/entity';
import { TaskStatus, TaskView } from '../../domain/enum';
import {
  TaskListFilter,
  TaskRepositoryPort,
  TaskSummary,
} from '../../domain/interface';

const ALIAS = 'task';
const DAYS_IN_WEEK = 7;
const DAYS_IN_MONTH = 30;
const MS_IN_DAY = 86_400_000;

const startOfDay = (date: Date): Date => {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  return start;
};

@Injectable()
export class TaskRepository implements TaskRepositoryPort {
  private readonly scoped: TenantScopedRepository<Task>;

  constructor(
    @InjectRepository(Task) orm: Repository<Task>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context, {
      ownerField: 'assigneeUserId',
      section: AccessSection.TASKS,
    });
  }

  async findPage(
    filter: TaskListFilter,
    page: PageRequest
  ): Promise<Page<Task>> {
    const query = this.scoped.scopedQuery(ALIAS);
    this.applyView(query, filter.view, filter.now);
    if (filter.assigneeUserId)
      query.andWhere(`${ALIAS}.assigneeUserId = :assignee`, {
        assignee: filter.assigneeUserId,
      });
    if (filter.contactId)
      query.andWhere(`${ALIAS}.contactId = :contactId`, {
        contactId: filter.contactId,
      });
    if (filter.relatedType)
      query.andWhere(`${ALIAS}.relatedType = :relatedType`, {
        relatedType: filter.relatedType,
      });
    if (filter.relatedId)
      query.andWhere(`${ALIAS}.relatedId = :relatedId`, {
        relatedId: filter.relatedId,
      });
    if (filter.priority)
      query.andWhere(`${ALIAS}.priority = :priority`, {
        priority: filter.priority,
      });
    if (filter.search)
      query.andWhere(`${ALIAS}.title ILIKE :search`, {
        search: `%${filter.search}%`,
      });
    const isDoneView = filter.view === TaskView.DONE;
    const [items, total] = await query
      .orderBy(
        isDoneView ? `${ALIAS}.completedAt` : `${ALIAS}.dueAt`,
        isDoneView ? 'DESC' : 'ASC'
      )
      .skip((page.page - 1) * page.limit)
      .take(page.limit)
      .getManyAndCount();
    return { items, total, page: page.page, limit: page.limit };
  }

  findInRange(
    from: Date,
    to: Date,
    assigneeUserId: string | undefined,
    limit: number
  ): Promise<Task[]> {
    const query = this.scoped
      .scopedQuery(ALIAS)
      .andWhere(`${ALIAS}.dueAt >= :from AND ${ALIAS}.dueAt < :to`, {
        from,
        to,
      })
      .andWhere(`${ALIAS}.status <> :cancelled`, {
        cancelled: TaskStatus.CANCELLED,
      });
    if (assigneeUserId)
      query.andWhere(`${ALIAS}.assigneeUserId = :assignee`, {
        assignee: assigneeUserId,
      });
    return query.orderBy(`${ALIAS}.dueAt`, 'ASC').take(limit).getMany();
  }

  async summarize(
    now: Date,
    assigneeUserId: string | undefined
  ): Promise<TaskSummary> {
    const today = startOfDay(now);
    const tomorrow = new Date(today.getTime() + MS_IN_DAY);
    const weekAgo = new Date(today.getTime() - DAYS_IN_WEEK * MS_IN_DAY);
    const monthAgo = new Date(today.getTime() - DAYS_IN_MONTH * MS_IN_DAY);
    const query = this.scoped.scopedQuery(ALIAS);
    if (assigneeUserId)
      query.andWhere(`${ALIAS}.assigneeUserId = :assignee`, {
        assignee: assigneeUserId,
      });
    const row = await query
      .select(
        `COUNT(*) FILTER (WHERE ${ALIAS}.status = :open AND ${ALIAS}.dueAt >= :now AND ${ALIAS}.dueAt < :tomorrow)`,
        'todayCount'
      )
      .addSelect(
        `COUNT(*) FILTER (WHERE ${ALIAS}.status = :open AND ${ALIAS}.dueAt < :now)`,
        'overdueCount'
      )
      .addSelect(`COUNT(*) FILTER (WHERE ${ALIAS}.status = :open)`, 'openCount')
      .addSelect(
        `COUNT(*) FILTER (WHERE ${ALIAS}.status = :done AND ${ALIAS}.completedAt >= :weekAgo)`,
        'doneThisWeekCount'
      )
      .addSelect(
        `COUNT(*) FILTER (WHERE ${ALIAS}.status = :done AND ${ALIAS}.completedAt >= :monthAgo)`,
        'doneLastMonthCount'
      )
      .addSelect(
        `COUNT(*) FILTER (WHERE ${ALIAS}.status = :done AND ${ALIAS}.completedAt >= :monthAgo AND ${ALIAS}.completedAt <= ${ALIAS}.dueAt)`,
        'doneOnTimeLastMonthCount'
      )
      .setParameters({
        open: TaskStatus.OPEN,
        done: TaskStatus.DONE,
        now,
        tomorrow,
        weekAgo,
        monthAgo,
      })
      .getRawOne<Record<keyof TaskSummary, string>>();
    return {
      todayCount: Number(row?.todayCount ?? 0),
      overdueCount: Number(row?.overdueCount ?? 0),
      openCount: Number(row?.openCount ?? 0),
      doneThisWeekCount: Number(row?.doneThisWeekCount ?? 0),
      doneLastMonthCount: Number(row?.doneLastMonthCount ?? 0),
      doneOnTimeLastMonthCount: Number(row?.doneOnTimeLastMonthCount ?? 0),
    };
  }

  findById(id: string): Promise<Task | null> {
    return this.scoped.findById(id);
  }

  create(values: Partial<Task>): Promise<Task> {
    return this.scoped.create(values);
  }

  save(task: Task): Promise<Task> {
    return this.scoped.save(task);
  }

  softDelete(id: string): Promise<void> {
    return this.scoped.softDelete(id);
  }

  moveContact(fromId: string, toId: string): Promise<void> {
    return this.scoped.moveContact(fromId, toId);
  }

  async reassignOpen(fromUserId: string, toUserId: string): Promise<number> {
    const result = await this.scoped
      .scopedUpdate()
      .set({ assigneeUserId: toUserId })
      .andWhere('assignee_user_id = :fromUserId', { fromUserId })
      .andWhere('status = :status', { status: TaskStatus.OPEN })
      .execute();
    return result.affected ?? 0;
  }

  private applyView(
    query: SelectQueryBuilder<Task>,
    view: TaskView,
    now: Date
  ): void {
    const tomorrow = new Date(startOfDay(now).getTime() + MS_IN_DAY);
    const open = { open: TaskStatus.OPEN };
    switch (view) {
      case TaskView.TODAY:
        query.andWhere(
          `${ALIAS}.status = :open AND ${ALIAS}.dueAt < :tomorrow`,
          { ...open, tomorrow }
        );
        break;
      case TaskView.OVERDUE:
        query.andWhere(`${ALIAS}.status = :open AND ${ALIAS}.dueAt < :now`, {
          ...open,
          now,
        });
        break;
      case TaskView.UPCOMING:
        query.andWhere(
          `${ALIAS}.status = :open AND ${ALIAS}.dueAt >= :tomorrow`,
          { ...open, tomorrow }
        );
        break;
      case TaskView.OPEN:
        query.andWhere(`${ALIAS}.status = :open`, open);
        break;
      case TaskView.DONE:
        query.andWhere(`${ALIAS}.status = :done`, { done: TaskStatus.DONE });
        break;
      default:
        break;
    }
  }
}
