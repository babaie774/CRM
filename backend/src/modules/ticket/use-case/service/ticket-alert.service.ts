import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  USER_DIRECTORY_PORT,
  UserDirectoryPort,
} from '@modules/identity/use-case/port';
import {
  NOTIFIER_PORT,
  NotifierPort,
} from '@modules/notification/use-case/port';

import { Inject, Injectable, Logger } from '@nestjs/common';

import {
  TICKET_JOB_BATCH_SIZE,
  TICKET_LINK_PREFIX,
  TICKET_MESSAGES,
} from '../../domain/constant';
import { Ticket } from '../../domain/entity';
import {
  TICKET_JOB_REPOSITORY_TOKEN,
  TicketJobRepositoryPort,
} from '../../domain/interface';

/** Worker job: tells the owner and managers once a ticket misses its SLA (20.04). */
@Injectable()
export class TicketAlertService {
  private readonly logger = new Logger(TicketAlertService.name);

  constructor(
    @Inject(TICKET_JOB_REPOSITORY_TOKEN)
    private readonly jobs: TicketJobRepositoryPort,
    @Inject(NOTIFIER_PORT) private readonly notifier: NotifierPort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort,
    private readonly context: RequestContextService
  ) {}

  async alertBreaches(): Promise<number> {
    const now = new Date();
    const breached = await this.jobs.findBreachedNotAlerted(
      now,
      TICKET_JOB_BATCH_SIZE
    );
    const byTenant = new Map<string, Ticket[]>();
    breached.forEach(ticket =>
      byTenant.set(ticket.tenantId, [
        ...(byTenant.get(ticket.tenantId) ?? []),
        ticket,
      ])
    );
    for (const [tenantId, tickets] of byTenant) {
      await this.runForTenant(tenantId, async () => {
        const managerIds = await this.users.findManagerIds();
        for (const ticket of tickets) {
          await this.notifier.notify({
            userIds: [
              ...new Set([...managerIds, ticket.assigneeUserId ?? '']),
            ].filter(Boolean),
            title: TICKET_MESSAGES.BREACH_TITLE,
            body: `#${ticket.number} ${ticket.subject}`,
            link: `${TICKET_LINK_PREFIX}${ticket.id}`,
          });
        }
      });
    }
    await this.jobs.markBreachAlerted(
      breached.map(ticket => ticket.id),
      now
    );
    return breached.length;
  }

  private async runForTenant(
    tenantId: string,
    work: () => Promise<void>
  ): Promise<void> {
    await this.context
      .runAsTenantSystem(tenantId, work)
      .catch((error: unknown) =>
        this.logger.error(
          `Ticket alerts failed for tenant ${tenantId}`,
          error instanceof Error ? error.stack : String(error)
        )
      );
  }
}
