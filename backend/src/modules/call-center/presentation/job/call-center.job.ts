import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

import { CallRecordingJobService } from '../../use-case/service';

/** Runs only in the worker process, where the schedule module is loaded. */
@Injectable()
export class CallCenterJob {
  constructor(private readonly recordings: CallRecordingJobService) {}

  @Cron(CronExpression.EVERY_DAY_AT_3AM, { name: 'call-recording-retention' })
  async purgeRecordings(): Promise<void> {
    await this.recordings.purgeExpired();
  }
}
