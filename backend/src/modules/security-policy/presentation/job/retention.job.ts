import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

import { RetentionService } from '../../use-case/service';

/** Runs only in the worker process, where the schedule module is loaded. */
@Injectable()
export class RetentionJob {
  constructor(private readonly retention: RetentionService) {}

  @Cron(CronExpression.EVERY_DAY_AT_3AM, {
    name: 'data-retention',
    timeZone: 'Asia/Tehran',
  })
  async run(): Promise<void> {
    await this.retention.purge();
  }
}
