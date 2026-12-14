import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

import { AppointmentReminderService } from '../../use-case/service';

/** Runs only in the worker process, where the schedule module is loaded. */
@Injectable()
export class AppointmentReminderJob {
  constructor(private readonly reminders: AppointmentReminderService) {}

  @Cron(CronExpression.EVERY_MINUTE, { name: 'appointment-sms-reminders' })
  async sendReminders(): Promise<void> {
    await this.reminders.sendDueReminders();
  }
}
