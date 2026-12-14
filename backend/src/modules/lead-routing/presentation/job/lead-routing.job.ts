import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

import { LeadRoutingJobService } from '../../use-case/service';

/** Runs only in the worker process, where the schedule module is loaded. */
@Injectable()
export class LeadRoutingJob {
  constructor(private readonly jobs: LeadRoutingJobService) {}

  @Cron(CronExpression.EVERY_10_MINUTES, { name: 'lead-reclaim' })
  async reclaim(): Promise<void> {
    await this.jobs.reclaim();
  }

  @Cron(CronExpression.EVERY_DAY_AT_3AM, { name: 'lead-reactivate' })
  async reactivate(): Promise<void> {
    await this.jobs.reactivate();
  }
}
