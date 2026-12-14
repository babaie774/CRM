import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { ScoreField, ScoreOperator } from '../enum';

/** "Source equals instagram: +10". A lead's auto score is the sum (04.08). */
@Entity('lead_score_rule')
@Index('idx_lead_score_rule_tenant', ['tenantId'])
export class LeadScoreRule extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: 20 })
  field!: ScoreField;

  @Column({ type: 'varchar', length: 10 })
  operator!: ScoreOperator;

  @Column({ type: 'varchar', length: 100, nullable: true })
  value!: string | null;

  @Column({ type: 'int' })
  points!: number;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;
}
