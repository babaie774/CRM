import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

import { WEBHOOK_BATCH_SIZE } from '../../domain/constant';
import { WebhookDispatchService } from '../../use-case/service';

/** Runs only in the worker process: sends due webhook deliveries (16.05). */
@Injectable()
export class WebhookDeliveryJob {
  private isRunning = false;

  constructor(private readonly dispatch: WebhookDispatchService) {}

  @Cron(CronExpression.EVERY_30_SECONDS, { name: 'webhook-deliveries' })
  async drain(): Promise<void> {
    if (this.isRunning) return;
    this.isRunning = true;
    try {
      while ((await this.dispatch.sendDue(WEBHOOK_BATCH_SIZE)) > 0) {
        // keep going until nothing is due
      }
    } finally {
      this.isRunning = false;
    }
  }
}
