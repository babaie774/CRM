import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

import { MonitoringAlertService } from '../../use-case/service';

/** Runs only in the worker process, where the schedule module is loaded. */
@Injectable()
export class MonitoringJob {
  constructor(private readonly alerts: MonitoringAlertService) {}

  @Cron(CronExpression.EVERY_MINUTE, { name: 'monitoring-alerts' })
  async run(): Promise<void> {
    await this.alerts.checkAvailability();
    await this.alerts.alertErrors();
  }
}
