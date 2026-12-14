import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  USER_DIRECTORY_PORT,
  UserDirectoryPort,
} from '@modules/identity/use-case/port';
import {
  NOTIFIER_PORT,
  NotifierPort,
} from '@modules/notification/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import { TASK_LINK_PREFIX, TASK_MESSAGES } from '../../domain/constant';
import {
  TASK_REPOSITORY_TOKEN,
  TaskRepositoryPort,
} from '../../domain/interface';
import { SystemTaskInput, TaskCreationPort } from '../port';

/** Tasks made by automation rather than by a person. */
@Injectable()
export class TaskCreationService implements TaskCreationPort {
  constructor(
    @Inject(TASK_REPOSITORY_TOKEN) private readonly tasks: TaskRepositoryPort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort,
    @Inject(NOTIFIER_PORT) private readonly notifier: NotifierPort,
    private readonly context: RequestContextService
  ) {}

  async createForSystem(input: SystemTaskInput): Promise<string | null> {
    if (!(await this.users.isActiveMember(input.assigneeUserId))) return null;
    const task = await this.tasks.create({
      title: input.title,
      description: input.description ?? null,
      dueAt: input.dueAt,
      assigneeUserId: input.assigneeUserId,
      createdByUserId: this.context.getUserId(),
      contactId: input.contactId ?? null,
      relatedType: input.relatedType ?? null,
      relatedId: input.relatedId ?? null,
    });
    await this.notifier.notify({
      userIds: [task.assigneeUserId],
      title: TASK_MESSAGES.ASSIGNED_TITLE,
      body: task.title,
      link: `${TASK_LINK_PREFIX}${task.id}`,
    });
    return task.id;
  }

  reassignOpen(fromUserId: string, toUserId: string): Promise<number> {
    return this.tasks.reassignOpen(fromUserId, toUserId);
  }
}
