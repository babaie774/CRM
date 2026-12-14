import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

import { ChequeAlertService } from '../../use-case/service';

/** Runs only in the worker process, where the schedule module is loaded. */
@Injectable()
export class ChequeReminderJob {
  constructor(private readonly alerts: ChequeAlertService) {}

  @Cron(CronExpression.EVERY_DAY_AT_8AM, {
    name: 'cheque-reminders',
    timeZone: 'Asia/Tehran',
  })
  async run(): Promise<void> {
    await this.alerts.sendDueReminders();
  }
}
