import { Injectable } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';

import { TrashPurgeService } from '../../use-case/service';

const EVERY_NIGHT_AT_3_30 = '30 3 * * *';

/** Runs only in the worker process, where the schedule module is loaded. */
@Injectable()
export class TrashPurgeJob {
  constructor(private readonly purge: TrashPurgeService) {}

  @Cron(EVERY_NIGHT_AT_3_30, { name: 'trash-purge', timeZone: 'Asia/Tehran' })
  async purgeExpired(): Promise<void> {
    await this.purge.purgeExpired();
  }
}
