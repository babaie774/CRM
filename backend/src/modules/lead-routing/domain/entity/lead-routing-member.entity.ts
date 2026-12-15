import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

/** An expert who can receive routed leads, with skills, cities and a cap. */
@Entity('lead_routing_member')
@Index('uq_lead_routing_member_user', ['tenantId', 'userId'], {
  unique: true,
  where: '"deleted_at" IS NULL',
})
export class LeadRoutingMember extends TenantOwnedEntity {
  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  /** Topics they handle, matched with the lead topic (03.04). */
  @Column({ type: 'text', array: true, default: () => "'{}'" })
  skills!: string[];

  /** Cities or branches they cover (03.05). */
  @Column({ type: 'text', array: true, default: () => "'{}'" })
  cities!: string[];

  /** No new leads once they have this many open (03.06); null = no cap. */
  @Column({ name: 'max_active_leads', type: 'int', nullable: true })
  maxActiveLeads!: number | null;

  /** Off while on leave: skipped, keeps the settings. */
  @Column({ name: 'is_available', type: 'boolean', default: true })
  isAvailable!: boolean;
}
