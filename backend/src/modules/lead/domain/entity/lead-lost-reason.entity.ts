import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

/** Standard reasons a lead dropped out, reportable (04.11). */
@Entity('lead_lost_reason')
@Index('idx_lead_lost_reason_tenant', ['tenantId', 'sortOrder'])
export class LeadLostReason extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: 80 })
  label!: string;

  @Column({ name: 'sort_order', type: 'int', default: 0 })
  sortOrder!: number;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;
}
