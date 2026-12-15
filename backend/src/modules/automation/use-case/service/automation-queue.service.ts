import { randomUUID } from 'node:crypto';

import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Inject, Injectable } from '@nestjs/common';
import { ClsService } from 'nestjs-cls';

import {
  AUTOMATION_DEFAULT_MAX_ATTEMPTS,
  AUTOMATION_MAX_CHAIN_DEPTH,
  AUTOMATION_RUN_CONTEXT_KEY,
} from '../../domain/constant';
import { AutomationRun } from '../../domain/entity';
import { AutomationRunStatus, AutomationSkipReason } from '../../domain/enum';
import {
  AUTOMATION_QUEUE_REPOSITORY_TOKEN,
  AutomationQueueRepositoryPort,
  EnqueueAutomationInput,
  RunningAutomation,
} from '../../domain/interface';

const toRunValues = (
  input: EnqueueAutomationInput,
  now: Date
): Partial<AutomationRun> => ({
  handler: input.handler,
  trigger: input.trigger,
  payload: input.payload ?? {},
  recordType: input.recordType ?? null,
  recordId: input.recordId ?? null,
  idempotencyKey: input.idempotencyKey ?? null,
  maxAttempts: input.maxAttempts ?? AUTOMATION_DEFAULT_MAX_ATTEMPTS,
  runAfter: input.runAfter ?? now,
});

/**
 * Queues background work (10.11). Work queued while another run is in
 * progress joins that run's chain; the same work for the same record twice
 * in one chain, or a chain that grows too long, is recorded as skipped
 * instead of run, so a rule can never keep starting itself (10.08).
 */
@Injectable()
export class AutomationQueueService {
  constructor(
    @Inject(AUTOMATION_QUEUE_REPOSITORY_TOKEN)
    private readonly queue: AutomationQueueRepositoryPort,
    private readonly context: RequestContextService,
    private readonly cls: ClsService
  ) {}

  async enqueue(input: EnqueueAutomationInput): Promise<AutomationRun> {
    const parent = this.running();
    const tenantId =
      input.tenantId ?? parent?.tenantId ?? this.context.getTenantId();
    if (input.idempotencyKey) {
      const existing = await this.queue.findByKey(
        tenantId,
        input.handler,
        input.idempotencyKey
      );
      if (existing) return existing;
    }
    const depth = parent ? parent.depth + 1 : 0;
    const chainId = parent?.chainId ?? randomUUID();
    const skipReason = await this.skipReason(tenantId, chainId, depth, input);
    const now = new Date();
    return this.queue.insert({
      ...toRunValues(input, now),
      tenantId,
      depth,
      chainId,
      parentRunId: parent?.id ?? null,
      status: skipReason
        ? AutomationRunStatus.SKIPPED
        : AutomationRunStatus.QUEUED,
      skipReason,
      finishedAt: skipReason ? now : null,
    });
  }

  private async skipReason(
    tenantId: string,
    chainId: string,
    depth: number,
    input: EnqueueAutomationInput
  ): Promise<AutomationSkipReason | null> {
    if (depth > AUTOMATION_MAX_CHAIN_DEPTH)
      return AutomationSkipReason.TOO_DEEP;
    if (depth === 0 || !input.recordId) return null;
    const isRepeat = await this.queue.existsInChain(
      tenantId,
      chainId,
      input.handler,
      input.recordId
    );
    return isRepeat ? AutomationSkipReason.LOOP : null;
  }

  private running(): RunningAutomation | undefined {
    return this.cls.isActive()
      ? this.cls.get<RunningAutomation | undefined>(AUTOMATION_RUN_CONTEXT_KEY)
      : undefined;
  }
}
