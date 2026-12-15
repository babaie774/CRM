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
  INSTALLMENT_REMINDER_DAYS,
  INVOICE_JOB_BATCH_SIZE,
  INVOICE_LINK_PREFIX,
  INVOICE_MESSAGES,
} from '../../domain/constant';
import { Installment } from '../../domain/entity';
import {
  INSTALLMENT_REPOSITORY_TOKEN,
  InstallmentRepositoryPort,
  INVOICE_REPOSITORY_TOKEN,
  InvoiceRepositoryPort,
} from '../../domain/interface';

/** Worker job: tells the invoice owner a few days before an instalment is due (18.11). */
@Injectable()
export class InstallmentAlertService {
  private readonly logger = new Logger(InstallmentAlertService.name);

  constructor(
    @Inject(INSTALLMENT_REPOSITORY_TOKEN)
    private readonly installments: InstallmentRepositoryPort,
    @Inject(INVOICE_REPOSITORY_TOKEN)
    private readonly invoices: InvoiceRepositoryPort,
    @Inject(NOTIFIER_PORT) private readonly notifier: NotifierPort,
    private readonly context: RequestContextService
  ) {}

  async sendDueReminders(): Promise<number> {
    const due = await this.installments.findDueForReminder(
      addDaysToDate(todayDateOnly(), INSTALLMENT_REMINDER_DAYS),
      INVOICE_JOB_BATCH_SIZE
    );
    const byTenant = new Map<string, Installment[]>();
    due.forEach(row =>
      byTenant.set(row.tenantId, [...(byTenant.get(row.tenantId) ?? []), row])
    );
    for (const [tenantId, rows] of byTenant) {
      await this.runForTenant(tenantId, rows);
    }
    await this.installments.markReminderSent(
      due.map(row => row.id),
      new Date()
    );
    return due.length;
  }

  private async runForTenant(
    tenantId: string,
    rows: Installment[]
  ): Promise<void> {
    try {
      await this.context.runAs(
        {
          userId: SYSTEM_ACTOR_ID,
          tenantId,
          role: RoleType.OWNER,
          packages: [],
        },
        async () => {
          const invoices = new Map(
            (await this.invoices.findByIds(rows.map(row => row.invoiceId))).map(
              invoice => [invoice.id, invoice]
            )
          );
          for (const row of rows) {
            const invoice = invoices.get(row.invoiceId);
            if (!invoice) continue;
            await this.notifier.notify({
              userIds: [invoice.ownerUserId],
              title: INVOICE_MESSAGES.INSTALLMENT_REMINDER_TITLE,
              body: `${invoice.number} - ${row.dueDate}`,
              link: `${INVOICE_LINK_PREFIX}${invoice.id}`,
            });
          }
        }
      );
    } catch (error) {
      this.logger.error(
        `Instalment reminders failed for tenant ${tenantId}`,
        error instanceof Error ? error.stack : String(error)
      );
    }
  }
}
