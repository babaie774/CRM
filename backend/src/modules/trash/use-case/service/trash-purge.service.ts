import { TrashRegistryService } from '@modules/base/trash/use-case/service';

import { Injectable, Logger } from '@nestjs/common';

import {
  TRASH_PURGE_BATCH_SIZE,
  TRASH_RETENTION_DAYS,
} from '../../domain/constant';

const MS_IN_DAY = 86_400_000;

/** Worker: removes for good what stayed in the bin longer than the retention. */
@Injectable()
export class TrashPurgeService {
  private readonly logger = new Logger(TrashPurgeService.name);

  constructor(private readonly registry: TrashRegistryService) {}

  async purgeExpired(now = new Date()): Promise<number> {
    const before = new Date(now.getTime() - TRASH_RETENTION_DAYS * MS_IN_DAY);
    let removed = 0;
    for (const provider of this.registry.all()) {
      try {
        const ids = await provider.findPurgeable(
          before,
          TRASH_PURGE_BATCH_SIZE
        );
        const allowed = await this.registry.purgeable(provider.type, ids);
        await provider.purge(allowed);
        removed += allowed.length;
      } catch (error) {
        this.logger.error(`Purge of ${provider.type} failed`, error as Error);
      }
    }
    if (removed) this.logger.log(`Purged ${removed} binned records`);
    return removed;
  }
}
