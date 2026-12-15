import { Inject, Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

import { DAY_MS, IDEMPOTENCY_KEEP_DAYS } from '../../domain/constant';
import {
  IDEMPOTENCY_REPOSITORY_TOKEN,
  IdempotencyRepositoryPort,
} from '../../domain/interface';

/** Runs only in the worker process, where the schedule module is loaded. */
@Injectable()
export class IdempotencyCleanupJob {
  constructor(
    @Inject(IDEMPOTENCY_REPOSITORY_TOKEN)
    private readonly records: IdempotencyRepositoryPort
  ) {}

  @Cron(CronExpression.EVERY_DAY_AT_3AM, { name: 'idempotency-cleanup' })
  async run(): Promise<void> {
    await this.records.removeOlderThan(
      new Date(Date.now() - IDEMPOTENCY_KEEP_DAYS * DAY_MS)
    );
  }
}
