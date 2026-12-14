import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

import { SubscriptionRunService } from '../../use-case/service';

/** Runs only in the worker process, where the schedule module is loaded. */
@Injectable()
export class SubscriptionJob {
  constructor(private readonly runs: SubscriptionRunService) {}

  @Cron(CronExpression.EVERY_DAY_AT_7AM, { name: 'subscription-billing' })
  async runDaily(): Promise<void> {
    await this.runs.runDaily();
  }
}
