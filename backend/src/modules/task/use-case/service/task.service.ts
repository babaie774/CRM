import { AuditAction } from '@modules/base/audit/domain/enum';
import { AuditService } from '@modules/base/audit/use-case/service';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { Page } from '@modules/base/repository/domain/interface';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  CONTACT_MERGED_EVENT,
  ContactMergedEvent,
} from '@modules/contact/domain/event';
import {
  CONTACT_REFERENCE_PORT,
  ContactReferencePort,
} from '@modules/contact/use-case/port';
import {
  USER_DIRECTORY_PORT,
  UserDirectoryPort,
} from '@modules/identity/use-case/port';
import {
  NOTIFIER_PORT,
  NotifierPort,
} from '@modules/notification/use-case/port';

import { Inject, Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';

import {
  TASK_AUDIT_ENTITY,
  TASK_CALENDAR_MAX_ROWS,
  TASK_LINK_PREFIX,
  TASK_MESSAGES,
} from '../../domain/constant';
import { Task } from '../../domain/entity';
import { TaskPriority, TaskRecurrence, TaskStatus } from '../../domain/enum';
import {
  TASK_REPOSITORY_TOKEN,
  TaskRepositoryPort,
} from '../../domain/interface';
import { nextOccurrence, shiftReminder } from '../../domain/util';
import {
  SaveTaskRequestDto,
  TaskCalendarQueryRequestDto,
  TaskListQueryRequestDto,
  TaskResponseDto,
  TaskSummaryResponseDto,
} from '../dto';

const PERCENT = 100;

@Injectable()
export class TaskService {
  constructor(
    @Inject(TASK_REPOSITORY_TOKEN) private readonly tasks: TaskRepositoryPort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort,
    @Inject(CONTACT_REFERENCE_PORT)
    private readonly contacts: ContactReferencePort,
    @Inject(NOTIFIER_PORT) private readonly notifier: NotifierPort,
    private readonly context: RequestContextService,
    private readonly audit: AuditService
  ) {}

  async findPage(
    query: TaskListQueryRequestDto
  ): Promise<Page<TaskResponseDto>> {
    const page = await this.tasks.findPage(
      { ...query, now: new Date() },
      query.toPageRequest()
    );
    return { ...page, items: await this.toResponses(page.items) };
  }

  async findCalendar(
    query: TaskCalendarQueryRequestDto
  ): Promise<TaskResponseDto[]> {
    const tasks = await this.tasks.findInRange(
      new Date(query.from),
      new Date(query.to),
      query.assigneeUserId,
      TASK_CALENDAR_MAX_ROWS
    );
    return this.toResponses(tasks);
  }

  async summarize(assigneeUserId?: string): Promise<TaskSummaryResponseDto> {
    const summary = await this.tasks.summarize(new Date(), assigneeUserId);
    const onTimeRatePercent = summary.doneLastMonthCount
      ? Math.round(
          (summary.doneOnTimeLastMonthCount / summary.doneLastMonthCount) *
            PERCENT
        )
      : null;
    return { ...summary, onTimeRatePercent };
  }

  async getOne(id: string): Promise<TaskResponseDto> {
    const [response] = await this.toResponses([await this.getById(id)]);
    return response;
  }

  async create(input: SaveTaskRequestDto): Promise<TaskResponseDto> {
    const values = await this.prepare(input);
    const task = await this.tasks.create({
      ...values,
      createdByUserId: this.context.getUserId(),
    });
    await this.notifyAssignee(task);
    return this.getOne(task.id);
  }

  async update(
    id: string,
    input: SaveTaskRequestDto
  ): Promise<TaskResponseDto> {
    const task = await this.getById(id);
    const before = { ...task };
    const values = await this.prepare(input);
    const isReassigned = values.assigneeUserId !== task.assigneeUserId;
    const isRemindMoved =
      values.remindAt?.getTime() !== task.remindAt?.getTime();
    Object.assign(task, values);
    if (isRemindMoved) task.reminderSentAt = null;
    if (values.dueAt && values.dueAt > new Date()) task.escalatedAt = null;
    const saved = await this.tasks.save(task);
    await this.audit.recordChanges(TASK_AUDIT_ENTITY, before, saved);
    if (isReassigned) await this.notifyAssignee(saved);
    return this.getOne(saved.id);
  }

  /** Done with a result; a repeating task gets its next occurrence (07.03, 07.11). */
  async complete(id: string, resultNote?: string): Promise<TaskResponseDto> {
    const task = await this.getOpen(id);
    task.status = TaskStatus.DONE;
    task.completedAt = new Date();
    task.resultNote = resultNote ?? null;
    await this.tasks.save(task);
    await this.audit.recordEvent({
      entityType: TASK_AUDIT_ENTITY,
      entityId: id,
      action: AuditAction.UPDATE,
    });
    await this.createNextOccurrence(task);
    return this.getOne(id);
  }

  async cancel(id: string): Promise<TaskResponseDto> {
    const task = await this.getOpen(id);
    task.status = TaskStatus.CANCELLED;
    await this.tasks.save(task);
    return this.getOne(id);
  }

  async reopen(id: string): Promise<TaskResponseDto> {
    const task = await this.getById(id);
    task.status = TaskStatus.OPEN;
    task.completedAt = null;
    await this.tasks.save(task);
    return this.getOne(id);
  }

  async remove(id: string): Promise<void> {
    await this.getById(id);
    await this.tasks.softDelete(id);
  }

  @OnEvent(CONTACT_MERGED_EVENT, { async: true, promisify: true })
  async onContactMerged(event: ContactMergedEvent): Promise<void> {
    await this.tasks.moveContact(event.sourceId, event.targetId);
  }

  private async getById(id: string): Promise<Task> {
    const task = await this.tasks.findById(id);
    if (!task) {
      throw AppException.notFound(TASK_MESSAGES.NOT_FOUND);
    }
    return task;
  }

  private async getOpen(id: string): Promise<Task> {
    const task = await this.getById(id);
    if (task.status !== TaskStatus.OPEN) {
      throw AppException.badRequest(TASK_MESSAGES.ALREADY_CLOSED);
    }
    return task;
  }

  private async prepare(input: SaveTaskRequestDto): Promise<Partial<Task>> {
    const assigneeUserId = input.assigneeUserId ?? this.context.getUserId();
    if (!(await this.users.isActiveMember(assigneeUserId))) {
      throw AppException.badRequest(TASK_MESSAGES.ASSIGNEE_INVALID);
    }
    if (input.contactId && !(await this.contacts.exists(input.contactId))) {
      throw AppException.notFound(TASK_MESSAGES.CONTACT_NOT_FOUND);
    }
    const dueAt = new Date(input.dueAt);
    const remindAt = input.remindAt ? new Date(input.remindAt) : null;
    if (remindAt && remindAt > dueAt) {
      throw AppException.badRequest(TASK_MESSAGES.REMIND_AFTER_DUE);
    }
    return {
      title: input.title.trim(),
      description: input.description ?? null,
      dueAt,
      remindAt,
      priority: input.priority ?? TaskPriority.NORMAL,
      assigneeUserId,
      contactId: input.contactId ?? null,
      relatedType: input.relatedType ?? null,
      relatedId: input.relatedId ?? null,
      recurrence: input.recurrence ?? TaskRecurrence.NONE,
    };
  }

  private async createNextOccurrence(task: Task): Promise<void> {
    const nextDueAt = nextOccurrence(task.dueAt, task.recurrence);
    if (!nextDueAt) return;
    await this.tasks.create({
      title: task.title,
      description: task.description,
      dueAt: nextDueAt,
      remindAt: shiftReminder(task.dueAt, task.remindAt, nextDueAt),
      priority: task.priority,
      assigneeUserId: task.assigneeUserId,
      createdByUserId: task.createdByUserId,
      contactId: task.contactId,
      relatedType: task.relatedType,
      relatedId: task.relatedId,
      recurrence: task.recurrence,
      seriesId: task.seriesId ?? task.id,
    });
  }

  private async notifyAssignee(task: Task): Promise<void> {
    if (task.assigneeUserId === this.context.getUserId()) return;
    await this.notifier.notify({
      userIds: [task.assigneeUserId],
      title: TASK_MESSAGES.ASSIGNED_TITLE,
      body: task.title,
      link: `${TASK_LINK_PREFIX}${task.id}`,
    });
  }

  private async toResponses(tasks: Task[]): Promise<TaskResponseDto[]> {
    const [users, contacts] = await Promise.all([
      this.users.findNames(tasks.map(task => task.assigneeUserId)),
      this.contacts.findNames(tasks.map(task => task.contactId ?? '')),
    ]);
    const now = new Date();
    return tasks.map(task =>
      TaskResponseDto.fromEntity(
        task,
        {
          assigneeName: users.get(task.assigneeUserId) ?? null,
          contactName: task.contactId
            ? (contacts.get(task.contactId) ?? null)
            : null,
        },
        now
      )
    );
  }
}
