import { Column, Entity, Index, PrimaryColumn } from 'typeorm';

/** Requests per user and panel section per day (29.05). Written in batches. */
@Entity('tenant_usage_day')
@Index('idx_tenant_usage_day_day', ['tenantId', 'day'])
export class TenantUsageDay {
  @PrimaryColumn({ name: 'tenant_id', type: 'uuid' })
  tenantId!: string;

  @PrimaryColumn({ type: 'date' })
  day!: string;

  @PrimaryColumn({ name: 'user_id', type: 'uuid' })
  userId!: string;

  @PrimaryColumn({ type: 'varchar', length: 40 })
  section!: string;

  @Column({ type: 'int', default: 0 })
  requests!: number;
}
