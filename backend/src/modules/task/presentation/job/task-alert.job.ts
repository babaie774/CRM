import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

import { TaskAlertService } from '../../use-case/service';

/** Runs only in the worker process, where the schedule module is loaded. */
@Injectable()
export class TaskAlertJob {
  constructor(private readonly alerts: TaskAlertService) {}

  @Cron(CronExpression.EVERY_MINUTE, { name: 'task-reminders' })
  async sendReminders(): Promise<void> {
    await this.alerts.sendDueReminders();
  }

  @Cron(CronExpression.EVERY_30_MINUTES, { name: 'task-escalations' })
  async escalate(): Promise<void> {
    await this.alerts.escalateOverdue();
  }
}
