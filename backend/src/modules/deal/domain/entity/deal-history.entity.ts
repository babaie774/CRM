import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { DealHistoryAction } from '../enum';

/** One step in the life of a deal; kept when the deal reopens (05.12). */
@Entity('deal_history')
@Index('idx_deal_history_tenant_deal', ['tenantId', 'dealId', 'createdAt'])
export class DealHistory extends TenantOwnedEntity {
  @Column({ name: 'deal_id', type: 'uuid' })
  dealId!: string;

  @Column({ type: 'varchar', length: 12 })
  action!: DealHistoryAction;

  @Column({ name: 'from_stage_id', type: 'uuid', nullable: true })
  fromStageId!: string | null;

  @Column({ name: 'to_stage_id', type: 'uuid', nullable: true })
  toStageId!: string | null;

  /** Seconds the deal spent in the stage it left (05.10). */
  @Column({ name: 'seconds_in_stage', type: 'int', nullable: true })
  secondsInStage!: number | null;

  @Column({ type: 'varchar', length: 300, nullable: true })
  reason!: string | null;

  @Column({ name: 'actor_user_id', type: 'uuid' })
  actorUserId!: string;
}
