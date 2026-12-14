import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { LeadHistoryKind } from '../enum';

/** Who moved or handed over a lead, and why (03.09). */
@Entity('lead_history')
@Index('idx_lead_history_tenant_lead', ['tenantId', 'leadId', 'createdAt'])
export class LeadHistory extends TenantOwnedEntity {
  @Column({ name: 'lead_id', type: 'uuid' })
  leadId!: string;

  @Column({ type: 'varchar', length: 12 })
  kind!: LeadHistoryKind;

  @Column({ name: 'from_value', type: 'varchar', length: 60, nullable: true })
  fromValue!: string | null;

  @Column({ name: 'to_value', type: 'varchar', length: 60, nullable: true })
  toValue!: string | null;

  @Column({ type: 'varchar', length: 300, nullable: true })
  note!: string | null;

  /** null for the system (routing, reclaim). */
  @Column({ name: 'actor_user_id', type: 'uuid', nullable: true })
  actorUserId!: string | null;
}
