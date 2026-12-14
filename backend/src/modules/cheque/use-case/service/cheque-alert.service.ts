import { RoleType } from '@modules/base/auth/domain/enum';
import { addDaysToDate, todayDateOnly } from '@modules/base/core/domain/util';
import { SYSTEM_ACTOR_ID } from '@modules/base/request-context/domain/constant';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  NOTIFIER_PORT,
  NotifierPort,
} from '@modules/notification/use-case/port';

import { Inject, Injectable, Logger } from '@nestjs/common';

import {
  CHEQUE_JOB_BATCH_SIZE,
  CHEQUE_LINK_PREFIX,
  CHEQUE_MESSAGES as M,
  CHEQUE_REMINDER_DAYS,
} from '../../domain/constant';
import { Cheque } from '../../domain/entity';
import {
  CHEQUE_JOB_REPOSITORY_TOKEN,
  ChequeJobRepositoryPort,
} from '../../domain/interface';

/** Worker job: tells whoever entered a cheque a few days before it is due (18.19). */
@Injectable()
export class ChequeAlertService {
  private readonly logger = new Logger(ChequeAlertService.name);

  constructor(
    @Inject(CHEQUE_JOB_REPOSITORY_TOKEN)
    private readonly cheques: ChequeJobRepositoryPort,
    @Inject(NOTIFIER_PORT) private readonly notifier: NotifierPort,
    private readonly context: RequestContextService
  ) {}

  async sendDueReminders(): Promise<number> {
    const due = await this.cheques.findDueForReminder(
      addDaysToDate(todayDateOnly(), CHEQUE_REMINDER_DAYS),
      CHEQUE_JOB_BATCH_SIZE
    );
    const byTenant = new Map<string, Cheque[]>();
    due.forEach(row =>
      byTenant.set(row.tenantId, [...(byTenant.get(row.tenantId) ?? []), row])
    );
    for (const [tenantId, rows] of byTenant) {
      await this.runForTenant(tenantId, rows);
    }
    await this.cheques.markReminderSent(
      due.map(row => row.id),
      new Date()
    );
    return due.length;
  }

  private async runForTenant(tenantId: string, rows: Cheque[]): Promise<void> {
    try {
      await this.context.runAs(
        {
          userId: SYSTEM_ACTOR_ID,
          tenantId,
          role: RoleType.OWNER,
          packages: [],
        },
        async () => {
          for (const row of rows) {
            if (!row.createdBy) continue;
            await this.notifier.notify({
              userIds: [row.createdBy],
              title: M.REMINDER_TITLE,
              body: `${row.partyName} - ${row.dueDate}`,
              link: `${CHEQUE_LINK_PREFIX}${row.id}`,
            });
          }
        }
      );
    } catch (error) {
      this.logger.error(
        `Cheque reminders failed for tenant ${tenantId}`,
        error instanceof Error ? error.stack : String(error)
      );
    }
  }
}
