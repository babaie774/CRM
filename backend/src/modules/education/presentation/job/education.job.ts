import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

import { EducationAlertService } from '../../use-case/service';

/** Runs only in the worker process, where the schedule module is loaded. */
@Injectable()
export class EducationJob {
  constructor(private readonly alerts: EducationAlertService) {}

  @Cron(CronExpression.EVERY_DAY_AT_6AM, { name: 'education-missing-reports' })
  async alertMissingReports(): Promise<void> {
    await this.alerts.alertSilentStudents();
  }
}
