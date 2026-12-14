import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

import {
  CampaignMessageJobService,
  EnrollmentJobService,
} from '../../use-case/service';

/** Runs only in the worker process, where the schedule module is loaded. */
@Injectable()
export class MarketingAutomationJob {
  constructor(
    private readonly enrollments: EnrollmentJobService,
    private readonly messages: CampaignMessageJobService
  ) {}

  @Cron(CronExpression.EVERY_MINUTE, { name: 'sequence-steps' })
  async runSequenceSteps(): Promise<void> {
    await this.enrollments.runDue();
  }

  @Cron(CronExpression.EVERY_MINUTE, { name: 'campaign-messages' })
  async sendCampaignMessages(): Promise<void> {
    await this.messages.sendDue();
  }
}
