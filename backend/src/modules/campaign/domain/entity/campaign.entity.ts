import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';
import { moneyTransformer } from '@modules/base/repository/domain/transformer';

import { Column, Entity, Index } from 'typeorm';

import { CampaignChannel, CampaignStatus } from '../enum';

/** A marketing campaign whose leads, cost and sales are tracked (08.01). */
@Entity('campaign')
@Index('idx_campaign_tenant_status', ['tenantId', 'status'])
@Index('uq_campaign_tenant_utm', ['tenantId', 'utmCampaign'], {
  unique: true,
  where: '"utm_campaign" IS NOT NULL AND "deleted_at" IS NULL',
})
export class Campaign extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: 120 })
  name!: string;

  @Column({ type: 'varchar', length: 16 })
  channel!: CampaignChannel;

  @Column({ type: 'varchar', length: 10, default: CampaignStatus.DRAFT })
  status!: CampaignStatus;

  @Column({ name: 'starts_on', type: 'date', nullable: true })
  startsOn!: string | null;

  @Column({ name: 'ends_on', type: 'date', nullable: true })
  endsOn!: string | null;

  /** Planned spend; actual spend is the sum of cost rows (08.03). */
  @Column({ type: 'bigint', nullable: true, transformer: moneyTransformer })
  budget!: number | null;

  /** Who it is for, e.g. grade 12 science students (08.05). */
  @Column({
    name: 'target_audience',
    type: 'varchar',
    length: 500,
    nullable: true,
  })
  targetAudience!: string | null;

  /** Leads whose utm_campaign equals this join the campaign (02.09). */
  @Column({
    name: 'utm_campaign',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  utmCampaign!: string | null;

  @Column({ type: 'text', nullable: true })
  notes!: string | null;
}
