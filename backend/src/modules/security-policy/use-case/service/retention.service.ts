import { Inject, Injectable, Logger } from '@nestjs/common';

import { PURGE_BATCH_SIZE } from '../../domain/constant';
import {
  RETENTION_REPOSITORY_TOKEN,
  RetentionRepositoryPort,
} from '../../domain/interface';

/** Worker: deletes log rows older than each organization's keep period (12.11). */
@Injectable()
export class RetentionService {
  private readonly logger = new Logger(RetentionService.name);

  constructor(
    @Inject(RETENTION_REPOSITORY_TOKEN)
    private readonly retention: RetentionRepositoryPort
  ) {}

  async purge(): Promise<{ audit: number; messages: number }> {
    const audit = await this.drain(size => this.retention.purgeAuditLog(size));
    const messages = await this.drain(size =>
      this.retention.purgeMessageLog(size)
    );
    if (audit || messages) {
      this.logger.log(
        `Retention removed ${audit} audit, ${messages} message rows`
      );
    }
    return { audit, messages };
  }

  private async drain(
    step: (size: number) => Promise<number>
  ): Promise<number> {
    let total = 0;
    for (;;) {
      const removed = await step(PURGE_BATCH_SIZE);
      total += removed;
      if (removed < PURGE_BATCH_SIZE) return total;
    }
  }
}
