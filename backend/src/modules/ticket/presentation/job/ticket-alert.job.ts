import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

import { TicketAlertService } from '../../use-case/service';

/** Runs only in the worker process, where the schedule module is loaded. */
@Injectable()
export class TicketAlertJob {
  constructor(private readonly alerts: TicketAlertService) {}

  @Cron(CronExpression.EVERY_5_MINUTES, { name: 'ticket-sla-breaches' })
  async alertBreaches(): Promise<void> {
    await this.alerts.alertBreaches();
  }
}
