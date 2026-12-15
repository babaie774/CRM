import {
  AUTOMATION_QUEUE_PORT,
  AutomationQueuePort,
} from '@modules/automation/use-case/port';
import { AuditAction } from '@modules/base/audit/domain/enum';
import {
  AUDIT_RECORDED_EVENT,
  AuditRecordedEvent,
} from '@modules/base/audit/domain/event';

import { Inject, Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';

import {
  ACCOUNTING_PUSH_HANDLER,
  ACCOUNTING_RECORD_TYPES,
} from '../../domain/constant';
import {
  ACCOUNTING_TENANT_REPOSITORY_TOKEN,
  AccountingTenantRepositoryPort,
} from '../../domain/interface';

const SENDING_ACTIONS = [AuditAction.CREATE, AuditAction.UPDATE];

/**
 * A changed invoice or a new payment queues a send. The worker decides what,
 * if anything, the accounting software needs (26.03); nothing is lost while
 * it is unreachable, the queue keeps retrying (26.06).
 */
@Injectable()
export class AccountingOutboxListener {
  constructor(
    @Inject(ACCOUNTING_TENANT_REPOSITORY_TOKEN)
    private readonly tenants: AccountingTenantRepositoryPort,
    @Inject(AUTOMATION_QUEUE_PORT) private readonly queue: AutomationQueuePort
  ) {}

  @OnEvent(AUDIT_RECORDED_EVENT, { async: true, promisify: true })
  async onFinancialChange(change: AuditRecordedEvent): Promise<void> {
    if (
      !ACCOUNTING_RECORD_TYPES.includes(change.entityType) ||
      !SENDING_ACTIONS.includes(change.action) ||
      !(await this.tenants.isActive(change.tenantId))
    ) {
      return;
    }
    await this.queue.enqueue({
      tenantId: change.tenantId,
      handler: ACCOUNTING_PUSH_HANDLER,
      trigger: `${change.entityType}.${change.action}`,
      recordType: change.entityType,
      recordId: change.entityId,
      payload: { recordType: change.entityType, recordId: change.entityId },
    });
  }
}
