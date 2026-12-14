import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

import { SMS_QUEUE_BATCH_SIZE } from '../../domain/constant';
import { MessageBulkService } from '../../use-case/service';

/** Runs only in the worker process: drains the bulk SMS queue (15.13). */
@Injectable()
export class SmsQueueJob {
  private isRunning = false;

  constructor(private readonly bulk: MessageBulkService) {}

  @Cron(CronExpression.EVERY_30_SECONDS, { name: 'sms-queue' })
  async drain(): Promise<void> {
    if (this.isRunning) return;
    this.isRunning = true;
    try {
      while ((await this.bulk.sendQueued(SMS_QUEUE_BATCH_SIZE)) > 0) {
        // keep going until the queue is empty
      }
    } finally {
      this.isRunning = false;
    }
  }
}
