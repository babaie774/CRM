import { AutomationHandler } from '@modules/automation/domain/interface';
import {
  AUTOMATION_HANDLER_REGISTRY_PORT,
  AutomationHandlerRegistryPort,
} from '@modules/automation/use-case/port';
import { PackageKey } from '@modules/base/auth/domain/enum';

import { Inject, Injectable, OnModuleInit } from '@nestjs/common';

import { RULE_HANDLER_KEY } from '../../domain/constant';
import {
  MARKETING_QUERY_REPOSITORY_TOKEN,
  MarketingQueryRepositoryPort,
  WORKFLOW_REPOSITORY_TOKEN,
  WorkflowRepositoryPort,
} from '../../domain/interface';
import { testConditions } from '../../domain/util';

import { WorkflowActionService } from './workflow-action.service';

/**
 * Runs one queued workflow on one record, in the worker: reads the record
 * as it is now, tests the conditions, then runs the actions or the
 * "otherwise" actions (10.02, 10.05).
 */
@Injectable()
export class WorkflowHandler implements AutomationHandler, OnModuleInit {
  readonly key = RULE_HANDLER_KEY;
  readonly packageKey = PackageKey.MARKETING;

  constructor(
    @Inject(AUTOMATION_HANDLER_REGISTRY_PORT)
    private readonly registry: AutomationHandlerRegistryPort,
    @Inject(WORKFLOW_REPOSITORY_TOKEN)
    private readonly workflows: WorkflowRepositoryPort,
    @Inject(MARKETING_QUERY_REPOSITORY_TOKEN)
    private readonly queries: MarketingQueryRepositoryPort,
    private readonly actions: WorkflowActionService
  ) {}

  onModuleInit(): void {
    this.registry.register(this);
  }

  async run(
    payload: Record<string, unknown>
  ): Promise<Record<string, unknown>> {
    const workflow = await this.workflows.findById(String(payload.workflowId));
    if (!workflow?.isActive) return { skipped: 'workflow_off' };
    const snapshot = await this.queries.findSnapshot(
      workflow.entityType,
      String(payload.entityId)
    );
    if (!snapshot) return { skipped: 'record_gone' };
    const { passed: isPassed } = testConditions(
      workflow.conditions,
      snapshot.fields
    );
    const outcomes = await this.actions.runAll(
      isPassed ? workflow.actions : workflow.elseActions,
      {
        contactId: snapshot.contactId,
        ownerUserId: snapshot.ownerUserId,
        relatedType: workflow.entityType,
        relatedId: snapshot.entityId,
      }
    );
    await this.workflows.recordRun(workflow.id);
    return { passed: isPassed, outcomes };
  }
}
