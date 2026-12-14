import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

/** A sales goal for one expert, or for the whole team when userId is null (13.13). */
@Entity('sales_target')
@Index('idx_sales_target_tenant_start', ['tenantId', 'startsOn'])
export class SalesTarget extends TenantOwnedEntity {
  @Column({ name: 'user_id', type: 'uuid', nullable: true })
  userId!: string | null;

  @Column({ name: 'starts_on', type: 'date' })
  startsOn!: string;

  @Column({ name: 'ends_on', type: 'date' })
  endsOn!: string;

  /** Rials. */
  @Column({ name: 'won_amount', type: 'bigint', nullable: true })
  wonAmount!: number | null;

  @Column({ name: 'won_deals', type: 'int', nullable: true })
  wonDeals!: number | null;

  @Column({ name: 'converted_leads', type: 'int', nullable: true })
  convertedLeads!: number | null;
}
