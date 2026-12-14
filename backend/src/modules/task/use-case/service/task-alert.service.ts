import { RoleType } from '@modules/base/auth/domain/enum';
import { SYSTEM_ACTOR_ID } from '@modules/base/request-context/domain/constant';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  USER_DIRECTORY_PORT,
  UserDirectoryPort,
} from '@modules/identity/use-case/port';
import {
  NOTIFIER_PORT,
  NotifierPort,
} from '@modules/notification/use-case/port';

import { Inject, Injectable, Logger } from '@nestjs/common';

import {
  TASK_ESCALATION_HOURS,
  TASK_JOB_BATCH_SIZE,
  TASK_LINK_PREFIX,
  TASK_MESSAGES,
} from '../../domain/constant';
import { Task } from '../../domain/entity';
import {
  TASK_JOB_REPOSITORY_TOKEN,
  TaskJobRepositoryPort,
} from '../../domain/interface';

const MS_IN_HOUR = 3_600_000;

const groupByTenant = (tasks: Task[]): Map<string, Task[]> => {
  const groups = new Map<string, Task[]>();
  tasks.forEach(task =>
    groups.set(task.tenantId, [...(groups.get(task.tenantId) ?? []), task])
  );
  return groups;
};

/**
 * Worker jobs: due reminders (07.02) and overdue alerts to managers (07.12).
 * Rows come from all tenants; each tenant runs in its own context.
 */
@Injectable()
export class TaskAlertService {
  private readonly logger = new Logger(TaskAlertService.name);

  constructor(
    @Inject(TASK_JOB_REPOSITORY_TOKEN)
    private readonly jobs: TaskJobRepositoryPort,
    @Inject(NOTIFIER_PORT) private readonly notifier: NotifierPort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort,
    private readonly context: RequestContextService
  ) {}

  async sendDueReminders(): Promise<number> {
    const now = new Date();
    const due = await this.jobs.findDueReminders(now, TASK_JOB_BATCH_SIZE);
    for (const [tenantId, tasks] of groupByTenant(due)) {
      await this.runForTenant(tenantId, async () => {
        for (const task of tasks) {
          await this.notifier.notify({
            userIds: [task.assigneeUserId],
            title: TASK_MESSAGES.REMINDER_TITLE,
            body: task.title,
            link: `${TASK_LINK_PREFIX}${task.id}`,
          });
        }
      });
    }
    await this.jobs.markReminderSent(
      due.map(task => task.id),
      now
    );
    return due.length;
  }

  async escalateOverdue(): Promise<number> {
    const now = new Date();
    const dueBefore = new Date(
      now.getTime() - TASK_ESCALATION_HOURS * MS_IN_HOUR
    );
    const overdue = await this.jobs.findToEscalate(
      dueBefore,
      TASK_JOB_BATCH_SIZE
    );
    for (const [tenantId, tasks] of groupByTenant(overdue)) {
      await this.runForTenant(tenantId, async () => {
        const managerIds = await this.users.findManagerIds();
        for (const task of tasks) {
          await this.notifier.notify({
            userIds: managerIds.filter(id => id !== task.assigneeUserId),
            title: TASK_MESSAGES.OVERDUE_TITLE,
            body: task.title,
            link: `${TASK_LINK_PREFIX}${task.id}`,
          });
        }
      });
    }
    await this.jobs.markEscalated(
      overdue.map(task => task.id),
      now
    );
    return overdue.length;
  }

  private async runForTenant(
    tenantId: string,
    work: () => Promise<void>
  ): Promise<void> {
    try {
      await this.context.runAs(
        {
          userId: SYSTEM_ACTOR_ID,
          tenantId,
          role: RoleType.OWNER,
          packages: [],
        },
        work
      );
    } catch (error) {
      this.logger.error(
        `Task alerts failed for tenant ${tenantId}`,
        error instanceof Error ? error.stack : String(error)
      );
    }
  }
}
