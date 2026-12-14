import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import {
  AUTOMATION_ERROR_MAX_LENGTH,
  AUTOMATION_HANDLER_MAX_LENGTH,
  AUTOMATION_IDEMPOTENCY_KEY_MAX_LENGTH,
  AUTOMATION_RECORD_TYPE_MAX_LENGTH,
  AUTOMATION_TRIGGER_MAX_LENGTH,
} from '../constant';
import { AutomationRunStatus, AutomationSkipReason } from '../enum';

/**
 * One piece of background work and its history: when, why and with what
 * result it ran (10.09). The worker runs queued rows with retries (10.11).
 */
@Entity('automation_run')
@Index('idx_automation_run_tenant', ['tenantId', 'createdAt'])
@Index('idx_automation_run_record', ['tenantId', 'recordType', 'recordId'])
@Index('idx_automation_run_chain', ['tenantId', 'chainId'])
@Index('idx_automation_run_due', ['runAfter'], {
  where: "status = 'queued'",
})
@Index('uq_automation_run_key', ['tenantId', 'handler', 'idempotencyKey'], {
  unique: true,
  where: 'idempotency_key IS NOT NULL',
})
export class AutomationRun extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: AUTOMATION_HANDLER_MAX_LENGTH })
  handler!: string;

  @Column({ type: 'varchar', length: 10, default: AutomationRunStatus.QUEUED })
  status!: AutomationRunStatus;

  /** What started it, e.g. "invoice.update" or "schedule". */
  @Column({ type: 'varchar', length: AUTOMATION_TRIGGER_MAX_LENGTH })
  trigger!: string;

  @Column({
    name: 'record_type',
    type: 'varchar',
    length: AUTOMATION_RECORD_TYPE_MAX_LENGTH,
    nullable: true,
  })
  recordType!: string | null;

  @Column({ name: 'record_id', type: 'uuid', nullable: true })
  recordId!: string | null;

  @Column({ type: 'jsonb', default: {} })
  payload!: Record<string, unknown>;

  @Column({ type: 'jsonb', nullable: true })
  result!: Record<string, unknown> | null;

  @Column({
    type: 'varchar',
    length: AUTOMATION_ERROR_MAX_LENGTH,
    nullable: true,
  })
  error!: string | null;

  @Column({ name: 'skip_reason', type: 'varchar', length: 20, nullable: true })
  skipReason!: AutomationSkipReason | null;

  @Column({ type: 'smallint', default: 0 })
  attempts!: number;

  @Column({ name: 'max_attempts', type: 'smallint' })
  maxAttempts!: number;

  /** 0 for work a person or a schedule started; +1 for each run that started another. */
  @Column({ type: 'smallint', default: 0 })
  depth!: number;

  @Column({ name: 'chain_id', type: 'uuid' })
  chainId!: string;

  @Column({ name: 'parent_run_id', type: 'uuid', nullable: true })
  parentRunId!: string | null;

  /** Same key, same handler: queued once, so a retry never does the work twice. */
  @Column({
    name: 'idempotency_key',
    type: 'varchar',
    length: AUTOMATION_IDEMPOTENCY_KEY_MAX_LENGTH,
    nullable: true,
  })
  idempotencyKey!: string | null;

  @Column({ name: 'run_after', type: 'timestamptz' })
  runAfter!: Date;

  @Column({ name: 'started_at', type: 'timestamptz', nullable: true })
  startedAt!: Date | null;

  @Column({ name: 'finished_at', type: 'timestamptz', nullable: true })
  finishedAt!: Date | null;
}
