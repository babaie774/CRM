import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';
import { moneyTransformer } from '@modules/base/repository/domain/transformer';

import { Column, Entity, Index } from 'typeorm';

import { DealStatus } from '../enum';

/** A sales opportunity; a contact may have several open at once (05.05). */
@Entity('deal')
@Index('idx_deal_tenant_stage', ['tenantId', 'stageId', 'status'])
@Index('idx_deal_tenant_contact', ['tenantId', 'contactId'])
@Index('idx_deal_tenant_owner', ['tenantId', 'ownerUserId', 'status'])
export class Deal extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: 160 })
  title!: string;

  @Column({ name: 'pipeline_id', type: 'uuid' })
  pipelineId!: string;

  @Column({ name: 'stage_id', type: 'uuid' })
  stageId!: string;

  @Column({ name: 'contact_id', type: 'uuid' })
  contactId!: string;

  /** Expected value in rials (05.06). */
  @Column({ type: 'bigint', nullable: true, transformer: moneyTransformer })
  value!: number | null;

  /** Set by hand; when empty the stage probability is used (05.07). */
  @Column({ type: 'smallint', nullable: true })
  probability!: number | null;

  @Column({ name: 'expected_close_date', type: 'date', nullable: true })
  expectedCloseDate!: string | null;

  @Column({ type: 'varchar', length: 10, default: DealStatus.OPEN })
  status!: DealStatus;

  @Column({ name: 'lost_reason', type: 'varchar', length: 300, nullable: true })
  lostReason!: string | null;

  @Column({ name: 'closed_at', type: 'timestamptz', nullable: true })
  closedAt!: Date | null;

  /** When the deal entered its current stage (05.10). */
  @Column({ name: 'stage_entered_at', type: 'timestamptz' })
  stageEnteredAt!: Date;

  /** Last move, edit or logged activity; drives the stale flag (05.14). */
  @Column({ name: 'last_activity_at', type: 'timestamptz' })
  lastActivityAt!: Date;

  /** Who the customer compares us with (05.13). */
  @Column({ type: 'jsonb', default: () => "'[]'" })
  competitors!: string[];

  @Column({ type: 'text', nullable: true })
  notes!: string | null;

  @Column({ name: 'owner_user_id', type: 'uuid' })
  ownerUserId!: string;
}
