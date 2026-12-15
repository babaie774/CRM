import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

import { SurveyJobService } from '../../use-case/service';

/** Runs only in the worker process, where the schedule module is loaded. */
@Injectable()
export class SurveyJob {
  constructor(private readonly surveys: SurveyJobService) {}

  @Cron(CronExpression.EVERY_10_MINUTES, { name: 'satisfaction-surveys' })
  async run(): Promise<void> {
    await this.surveys.run();
  }
}
