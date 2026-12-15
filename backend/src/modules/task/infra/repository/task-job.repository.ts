import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, IsNull, LessThanOrEqual, Repository } from 'typeorm';

import { Task } from '../../domain/entity';
import { TaskStatus } from '../../domain/enum';
import { TaskJobRepositoryPort } from '../../domain/interface';

/** Cross-tenant queries for the worker. Never used by HTTP routes. */
@Injectable()
export class TaskJobRepository implements TaskJobRepositoryPort {
  constructor(@InjectRepository(Task) private readonly orm: Repository<Task>) {}

  findDueReminders(now: Date, limit: number): Promise<Task[]> {
    return this.orm.find({
      where: {
        status: TaskStatus.OPEN,
        reminderSentAt: IsNull(),
        remindAt: LessThanOrEqual(now),
      },
      order: { remindAt: 'ASC' },
      take: limit,
    });
  }

  async markReminderSent(ids: string[], at: Date): Promise<void> {
    if (ids.length)
      await this.orm.update({ id: In(ids) }, { reminderSentAt: at });
  }

  findToEscalate(dueBefore: Date, limit: number): Promise<Task[]> {
    return this.orm.find({
      where: {
        status: TaskStatus.OPEN,
        escalatedAt: IsNull(),
        dueAt: LessThanOrEqual(dueBefore),
      },
      order: { dueAt: 'ASC' },
      take: limit,
    });
  }

  async markEscalated(ids: string[], at: Date): Promise<void> {
    if (ids.length) await this.orm.update({ id: In(ids) }, { escalatedAt: at });
  }
}
