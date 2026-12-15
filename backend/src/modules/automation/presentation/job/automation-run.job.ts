import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

import { AUTOMATION_BATCH_SIZE } from '../../domain/constant';
import { AutomationRunnerService } from '../../use-case/service';

/** Runs only in the worker process: drains the automation queue (10.11). */
@Injectable()
export class AutomationRunJob {
  private isRunning = false;

  constructor(private readonly runner: AutomationRunnerService) {}

  @Cron(CronExpression.EVERY_10_SECONDS, { name: 'automation-runs' })
  async drain(): Promise<void> {
    if (this.isRunning) return;
    this.isRunning = true;
    try {
      while ((await this.runner.runDue(AUTOMATION_BATCH_SIZE)) > 0) {
        // keep going until nothing is due
      }
    } finally {
      this.isRunning = false;
    }
  }
}
