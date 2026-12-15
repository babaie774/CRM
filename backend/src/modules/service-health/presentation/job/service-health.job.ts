import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

import { ServiceHealthService } from '../../use-case/service';

/** Runs only in the worker process, where the schedule module is loaded. */
@Injectable()
export class ServiceHealthJob {
  constructor(private readonly health: ServiceHealthService) {}

  @Cron(CronExpression.EVERY_10_MINUTES, { name: 'service-health-alerts' })
  async run(): Promise<void> {
    await this.health.alertFailing();
  }
}
