import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { AutomationRun } from '../../domain/entity';
import { AutomationRunStatus } from '../../domain/enum';
import {
  AutomationQueueRepositoryPort,
  ClaimedAutomationRun,
} from '../../domain/interface';

/**
 * Cross-tenant queue for producers and the worker. Every method takes or
 * returns rows of exactly the tenant it was given.
 */
@Injectable()
export class AutomationQueueRepository implements AutomationQueueRepositoryPort {
  constructor(
    @InjectRepository(AutomationRun)
    private readonly runs: Repository<AutomationRun>
  ) {}

  findByKey(
    tenantId: string,
    handler: string,
    idempotencyKey: string
  ): Promise<AutomationRun | null> {
    return this.runs.findOne({ where: { tenantId, handler, idempotencyKey } });
  }

  existsInChain(
    tenantId: string,
    chainId: string,
    handler: string,
    recordId: string
  ): Promise<boolean> {
    return this.runs.exists({
      where: { tenantId, chainId, handler, recordId },
    });
  }

  /** A second insert with the same key keeps the first row (10.11). */
  async insert(values: Partial<AutomationRun>): Promise<AutomationRun> {
    const result = await this.runs
      .createQueryBuilder()
      .insert()
      .values(values as never)
      .orIgnore()
      .returning('*')
      .execute();
    const [row] = result.raw as { id?: string }[];
    if (row?.id) return this.runs.findOneByOrFail({ id: row.id });
    return this.runs.findOneByOrFail({
      tenantId: values.tenantId,
      handler: values.handler,
      idempotencyKey: values.idempotencyKey ?? undefined,
    });
  }

  /** queued (or stuck running) -> running in one statement; SKIP LOCKED keeps workers apart. */
  async claimDue(
    now: Date,
    staleBefore: Date,
    limit: number
  ): Promise<ClaimedAutomationRun[]> {
    const result: [ClaimedAutomationRun[], number] = await this.runs.query(
      `UPDATE automation_run
       SET status = $1, started_at = $2, updated_at = now()
       WHERE id IN (
         SELECT id FROM automation_run
         WHERE deleted_at IS NULL AND (
           (status = $3 AND run_after <= $2)
           OR (status = $1 AND started_at < $4)
         )
         ORDER BY run_after
         LIMIT $5
         FOR UPDATE SKIP LOCKED
       )
       RETURNING id, tenant_id AS "tenantId", handler, payload, attempts,
         max_attempts AS "maxAttempts", depth, chain_id AS "chainId"`,
      [
        AutomationRunStatus.RUNNING,
        now,
        AutomationRunStatus.QUEUED,
        staleBefore,
        limit,
      ]
    );
    return result[0];
  }

  async finish(id: string, values: Partial<AutomationRun>): Promise<void> {
    await this.runs.update({ id }, values as never);
  }
}
