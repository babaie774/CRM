import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { RuleEntityType, RuleEvent } from '../enum';
import {
  RuleAction,
  RuleCondition,
} from '../interface/marketing-automation.types';

/**
 * A workflow (10.01–10.05): when a record is created or changed, wait
 * (optional), test the conditions again, then take the actions, or the
 * else actions when the conditions fail.
 */
@Entity('marketing_workflow')
@Index('idx_marketing_workflow_trigger', ['tenantId', 'entityType', 'event'])
export class MarketingWorkflow extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: 80 })
  name!: string;

  @Column({ name: 'entity_type', type: 'varchar', length: 12 })
  entityType!: RuleEntityType;

  @Column({ type: 'varchar', length: 10 })
  event!: RuleEvent;

  /** For updates: run only when this field changed. */
  @Column({ name: 'watch_field', type: 'varchar', length: 40, nullable: true })
  watchField!: string | null;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  conditions!: RuleCondition[];

  @Column({ type: 'jsonb', default: () => "'[]'" })
  actions!: RuleAction[];

  @Column({ name: 'else_actions', type: 'jsonb', default: () => "'[]'" })
  elseActions!: RuleAction[];

  @Column({ name: 'delay_minutes', type: 'int', default: 0 })
  delayMinutes!: number;

  @Column({ name: 'is_active', type: 'boolean', default: false })
  isActive!: boolean;

  @Column({ name: 'run_count', type: 'int', default: 0 })
  runCount!: number;

  @Column({ name: 'last_run_at', type: 'timestamptz', nullable: true })
  lastRunAt!: Date | null;
}
