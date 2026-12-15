import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Inject, Injectable } from '@nestjs/common';

import { MS_IN_DAY, PURGE_BATCH } from '../../domain/constant';
import {
  CALL_CENTER_SETTINGS_REPOSITORY_TOKEN,
  CALL_RECORD_REPOSITORY_TOKEN,
  CallCenterSettingsRepositoryPort,
  CallRecordRepositoryPort,
} from '../../domain/interface';

/** Drops recording links past each tenant's retention period (06.15). */
@Injectable()
export class CallRecordingJobService {
  constructor(
    @Inject(CALL_CENTER_SETTINGS_REPOSITORY_TOKEN)
    private readonly settings: CallCenterSettingsRepositoryPort,
    @Inject(CALL_RECORD_REPOSITORY_TOKEN)
    private readonly calls: CallRecordRepositoryPort,
    private readonly context: RequestContextService
  ) {}

  async purgeExpired(): Promise<number> {
    let purged = 0;
    for (const row of await this.settings.findAllWithRetention()) {
      const days = row.recordingRetentionDays ?? 0;
      const before = new Date(Date.now() - days * MS_IN_DAY);
      purged += await this.context.runAsTenantSystem(row.tenantId, async () => {
        let count = 0;
        let batch = PURGE_BATCH;
        while (batch === PURGE_BATCH) {
          batch = await this.calls.purgeRecordings(before, PURGE_BATCH);
          count += batch;
        }
        return count;
      });
    }
    return purged;
  }
}
