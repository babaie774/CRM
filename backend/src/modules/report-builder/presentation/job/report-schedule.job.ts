import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

import { ReportScheduleService } from '../../use-case/service';

/** Runs only in the worker process, where the schedule module is loaded. */
@Injectable()
export class ReportScheduleJob {
  constructor(private readonly schedules: ReportScheduleService) {}

  @Cron(CronExpression.EVERY_DAY_AT_7AM, {
    name: 'scheduled-reports',
    timeZone: 'Asia/Tehran',
  })
  async run(): Promise<void> {
    await this.schedules.sendDue();
  }
}
