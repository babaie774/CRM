import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

import { InstallmentAlertService } from '../../use-case/service';

/** Runs only in the worker process, where the schedule module is loaded. */
@Injectable()
export class InstallmentReminderJob {
  constructor(private readonly alerts: InstallmentAlertService) {}

  @Cron(CronExpression.EVERY_DAY_AT_9AM, {
    name: 'installment-reminders',
    timeZone: 'Asia/Tehran',
  })
  async run(): Promise<void> {
    await this.alerts.sendDueReminders();
  }
}
