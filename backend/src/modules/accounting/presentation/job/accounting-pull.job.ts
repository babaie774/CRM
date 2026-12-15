import {
  AUTOMATION_QUEUE_PORT,
  AutomationQueuePort,
} from '@modules/automation/use-case/port';

import { Inject, Injectable } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';

import {
  ACCOUNTING_PULL_CRON,
  ACCOUNTING_PULL_HANDLER,
} from '../../domain/constant';
import {
  ACCOUNTING_TENANT_REPOSITORY_TOKEN,
  AccountingTenantRepositoryPort,
} from '../../domain/interface';

const MINUTE_KEY_LENGTH = 16;

/** Runs only in the worker: queues a settlement pull per API connection (26.04). */
@Injectable()
export class AccountingPullJob {
  constructor(
    @Inject(ACCOUNTING_TENANT_REPOSITORY_TOKEN)
    private readonly tenants: AccountingTenantRepositoryPort,
    @Inject(AUTOMATION_QUEUE_PORT) private readonly queue: AutomationQueuePort
  ) {}

  @Cron(ACCOUNTING_PULL_CRON, { name: 'accounting-pull' })
  async queuePulls(): Promise<void> {
    const slot = new Date().toISOString().slice(0, MINUTE_KEY_LENGTH);
    for (const tenantId of await this.tenants.findPullableTenants()) {
      await this.queue.enqueue({
        tenantId,
        handler: ACCOUNTING_PULL_HANDLER,
        trigger: 'schedule',
        idempotencyKey: `pull:${slot}`,
      });
    }
  }
}
