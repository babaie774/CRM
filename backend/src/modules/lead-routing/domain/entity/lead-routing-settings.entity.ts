import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

/** One row per tenant: the background lead jobs. */
@Entity('lead_routing_settings')
@Index('uq_lead_routing_settings_tenant', ['tenantId'], { unique: true })
export class LeadRoutingSettings extends TenantOwnedEntity {
  /** Untouched this long after assignment: back to the queue (03.07). Null = off. */
  @Column({ name: 'reclaim_after_hours', type: 'int', nullable: true })
  reclaimAfterHours!: number | null;

  /** Lost this long ago: opened again (04.12). Null = off. */
  @Column({ name: 'reactivate_after_days', type: 'int', nullable: true })
  reactivateAfterDays!: number | null;
}
