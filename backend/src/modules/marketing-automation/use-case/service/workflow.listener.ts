import {
  AUTOMATION_QUEUE_PORT,
  AutomationQueuePort,
} from '@modules/automation/use-case/port';
import { AuditAction } from '@modules/base/audit/domain/enum';
import {
  AUDIT_RECORDED_EVENT,
  AuditRecordedEvent,
} from '@modules/base/audit/domain/event';
import { PackageKey } from '@modules/base/auth/domain/enum';
import {
  TENANT_LOOKUP_PORT,
  TenantLookupPort,
} from '@modules/tenant/use-case/port';

import { Inject, Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';

import {
  MS_IN_MINUTE,
  RULE_HANDLER_KEY,
  RULE_TRIGGER,
} from '../../domain/constant';
import { MarketingWorkflow } from '../../domain/entity';
import { RuleEntityType, RuleEvent } from '../../domain/enum';
import {
  WORKFLOW_REPOSITORY_TOKEN,
  WorkflowRepositoryPort,
} from '../../domain/interface';

const EVENTS: Partial<Record<AuditAction, RuleEvent>> = {
  [AuditAction.CREATE]: RuleEvent.CREATED,
  [AuditAction.UPDATE]: RuleEvent.UPDATED,
};

const ENTITY_TYPES = new Set<string>(Object.values(RuleEntityType));

/**
 * A lead, deal or contact was created or changed: queue every active
 * workflow that waits for it (10.01). The run tests the conditions later,
 * after the delay (10.04), so the record is read as it is then.
 */
@Injectable()
export class WorkflowListener {
  private readonly logger = new Logger(WorkflowListener.name);

  constructor(
    @Inject(WORKFLOW_REPOSITORY_TOKEN)
    private readonly workflows: WorkflowRepositoryPort,
    @Inject(AUTOMATION_QUEUE_PORT) private readonly queue: AutomationQueuePort,
    @Inject(TENANT_LOOKUP_PORT) private readonly tenants: TenantLookupPort
  ) {}

  @OnEvent(AUDIT_RECORDED_EVENT, { async: true, promisify: true })
  async onRecordChanged(change: AuditRecordedEvent): Promise<void> {
    const event = EVENTS[change.action];
    if (!event || !ENTITY_TYPES.has(change.entityType)) return;
    try {
      const access = await this.tenants.findAccessById(change.tenantId);
      if (!access?.packages.includes(PackageKey.MARKETING)) return;
      const workflows = await this.workflows.findActiveFor(
        change.tenantId,
        change.entityType as RuleEntityType,
        event
      );
      for (const workflow of workflows) {
        if (!watches(workflow, change.changedFields)) continue;
        await this.queue.enqueue({
          tenantId: change.tenantId,
          handler: RULE_HANDLER_KEY,
          trigger: RULE_TRIGGER,
          payload: { workflowId: workflow.id, entityId: change.entityId },
          recordType: change.entityType,
          recordId: change.entityId,
          runAfter: new Date(
            change.occurredAt.getTime() + workflow.delayMinutes * MS_IN_MINUTE
          ),
        });
      }
    } catch (error: unknown) {
      this.logger.error(
        `Workflow queueing failed for ${change.entityType} ${change.entityId}`,
        error instanceof Error ? error.stack : String(error)
      );
    }
  }
}

/** With a watched field, an update counts only when that field changed. */
const watches = (
  workflow: MarketingWorkflow,
  changedFields: string[] | undefined
): boolean =>
  !workflow.watchField || (changedFields ?? []).includes(workflow.watchField);
