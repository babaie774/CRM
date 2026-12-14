import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Inject, Injectable, Logger } from '@nestjs/common';
import { ClsService } from 'nestjs-cls';

import {
  AUTOMATION_ERROR_MAX_LENGTH,
  AUTOMATION_RUN_CONTEXT_KEY,
  AUTOMATION_STALE_MINUTES,
} from '../../domain/constant';
import { AutomationRunStatus, AutomationSkipReason } from '../../domain/enum';
import {
  AUTOMATION_QUEUE_REPOSITORY_TOKEN,
  AutomationQueueRepositoryPort,
  ClaimedAutomationRun,
  RunningAutomation,
} from '../../domain/interface';
import { minutesBefore, nextAutomationAttemptAt } from '../../domain/util';

import { AutomationHandlerRegistry } from './automation-handler-registry.service';

/** Worker: runs due work for its tenant, keeps the result, retries failures (10.09, 10.11). */
@Injectable()
export class AutomationRunnerService {
  private readonly logger = new Logger(AutomationRunnerService.name);

  constructor(
    @Inject(AUTOMATION_QUEUE_REPOSITORY_TOKEN)
    private readonly queue: AutomationQueueRepositoryPort,
    private readonly handlers: AutomationHandlerRegistry,
    private readonly context: RequestContextService,
    private readonly cls: ClsService
  ) {}

  /** One batch; returns how many runs were taken. */
  async runDue(batchSize: number): Promise<number> {
    const now = new Date();
    const runs = await this.queue.claimDue(
      now,
      minutesBefore(now, AUTOMATION_STALE_MINUTES),
      batchSize
    );
    for (const run of runs) await this.execute(run);
    return runs.length;
  }

  private async execute(run: ClaimedAutomationRun): Promise<void> {
    const handler = this.handlers.find(run.handler);
    if (!handler) {
      await this.queue.finish(run.id, {
        status: AutomationRunStatus.SKIPPED,
        skipReason: AutomationSkipReason.NO_HANDLER,
        finishedAt: new Date(),
      });
      return;
    }
    const attempts = run.attempts + 1;
    const running: RunningAutomation = {
      id: run.id,
      tenantId: run.tenantId,
      chainId: run.chainId,
      depth: run.depth,
    };
    try {
      const result = await this.context.runAsTenantSystem(run.tenantId, () => {
        this.cls.set(AUTOMATION_RUN_CONTEXT_KEY, running);
        return handler.run(run.payload);
      });
      await this.queue.finish(run.id, {
        status: AutomationRunStatus.SUCCEEDED,
        attempts,
        result: result ?? null,
        error: null,
        finishedAt: new Date(),
      });
    } catch (error) {
      await this.fail(run, attempts, error);
    }
  }

  private async fail(
    run: ClaimedAutomationRun,
    attempts: number,
    error: unknown
  ): Promise<void> {
    const message = (
      error instanceof Error ? error.message : String(error)
    ).slice(0, AUTOMATION_ERROR_MAX_LENGTH);
    this.logger.warn(`Run ${run.id} (${run.handler}) failed: ${message}`);
    const now = new Date();
    await this.queue.finish(
      run.id,
      attempts < run.maxAttempts
        ? {
            status: AutomationRunStatus.QUEUED,
            attempts,
            error: message,
            runAfter: nextAutomationAttemptAt(attempts, now),
          }
        : {
            status: AutomationRunStatus.FAILED,
            attempts,
            error: message,
            finishedAt: now,
          }
    );
  }
}
