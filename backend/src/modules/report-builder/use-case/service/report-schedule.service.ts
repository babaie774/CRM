import { RoleType } from '@modules/base/auth/domain/enum';
import { SYSTEM_ACTOR_ID } from '@modules/base/request-context/domain/constant';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  NOTIFIER_PORT,
  NotifierPort,
} from '@modules/notification/use-case/port';
import {
  TENANT_LOOKUP_PORT,
  TenantLookupPort,
} from '@modules/tenant/use-case/port';

import { Inject, Injectable, Logger } from '@nestjs/common';

import {
  REPORT_BUILDER_MESSAGES as M,
  REPORT_JOB_BATCH_SIZE,
  REPORT_LINK_PREFIX,
  SCHEDULE_GAP_DAYS,
} from '../../domain/constant';
import { CustomReport } from '../../domain/entity';
import {
  REPORT_SCHEDULE_REPOSITORY_TOKEN,
  ReportScheduleRepositoryPort,
} from '../../domain/interface';

import { ReportBuilderService } from './report-builder.service';

const MS_IN_DAY = 86_400_000;
/** A send counts as due a little early, so a daily job never slips a day. */
const EARLY_MS = 3_600_000;

/** Worker: tells the recipients of a scheduled report when it is due (13.15). */
@Injectable()
export class ReportScheduleService {
  private readonly logger = new Logger(ReportScheduleService.name);

  constructor(
    @Inject(REPORT_SCHEDULE_REPOSITORY_TOKEN)
    private readonly schedules: ReportScheduleRepositoryPort,
    @Inject(NOTIFIER_PORT) private readonly notifier: NotifierPort,
    @Inject(TENANT_LOOKUP_PORT) private readonly tenants: TenantLookupPort,
    private readonly reports: ReportBuilderService,
    private readonly context: RequestContextService
  ) {}

  async sendDue(now: Date = new Date()): Promise<number> {
    const due = (
      await this.schedules.findScheduled(REPORT_JOB_BATCH_SIZE)
    ).filter(report => isDue(report, now));
    for (const report of due) {
      await this.send(report);
      await this.schedules.markSent(report.id, now);
    }
    return due.length;
  }

  private async send(report: CustomReport): Promise<void> {
    try {
      const access = await this.tenants.findAccessById(report.tenantId);
      if (!access?.isActive || !report.recipientUserIds.length) return;
      await this.context.runAs(
        {
          userId: SYSTEM_ACTOR_ID,
          tenantId: report.tenantId,
          role: RoleType.OWNER,
          packages: access.packages,
        },
        async () => {
          const result = await this.reports.runReport(report.id);
          await this.notifier.notify({
            userIds: report.recipientUserIds,
            title: M.SCHEDULED_TITLE,
            body: `${report.name} - ${result.rows.length} ${M.ROWS_SUFFIX}`,
            link: `${REPORT_LINK_PREFIX}${report.id}`,
          });
        }
      );
    } catch (error) {
      this.logger.error(
        `Scheduled report ${report.id} failed`,
        error instanceof Error ? error.stack : String(error)
      );
    }
  }
}

export const isDue = (report: CustomReport, now: Date): boolean => {
  const gapDays = SCHEDULE_GAP_DAYS[report.frequency];
  if (!gapDays) return false;
  if (!report.lastSentAt) return true;
  return (
    now.getTime() - report.lastSentAt.getTime() >=
    gapDays * MS_IN_DAY - EARLY_MS
  );
};
