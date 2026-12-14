import { ENVIRONMENT_CONFIG_KEY } from '@modules/base/core/domain/constant';
import { Environment } from '@modules/base/core/domain/interface';

import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Cron, CronExpression } from '@nestjs/schedule';

import { SubscriptionRunService } from '../../use-case/service';

/**
 * Runs only in the worker process, where the schedule module is loaded.
 * A customer's own server has no subscription billing (23.14).
 */
@Injectable()
export class SubscriptionJob {
  private readonly isCloud: boolean;

  constructor(
    private readonly runs: SubscriptionRunService,
    config: ConfigService
  ) {
    this.isCloud =
      config.getOrThrow<Environment>(ENVIRONMENT_CONFIG_KEY).installation
        .mode === 'cloud';
  }

  @Cron(CronExpression.EVERY_DAY_AT_7AM, { name: 'subscription-billing' })
  async runDaily(): Promise<void> {
    if (this.isCloud) await this.runs.runDaily();
  }
}
