import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

import { CustomerSuccessService } from '../../use-case/service';

/** Runs only in the worker process, where the schedule module is loaded. */
@Injectable()
export class CustomerSuccessJob {
  constructor(private readonly success: CustomerSuccessService) {}

  @Cron(CronExpression.EVERY_DAY_AT_9AM, {
    name: 'customer-usage-check',
    timeZone: 'Asia/Tehran',
  })
  async run(): Promise<void> {
    await this.success.checkUsage();
  }
}
