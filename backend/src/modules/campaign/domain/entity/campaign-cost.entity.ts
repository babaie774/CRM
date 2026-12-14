import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';
import { moneyTransformer } from '@modules/base/repository/domain/transformer';

import { Column, Entity, Index } from 'typeorm';

/** Money spent on a campaign on one day (08.03). */
@Entity('campaign_cost')
@Index('idx_campaign_cost_campaign', ['tenantId', 'campaignId', 'spentOn'])
export class CampaignCost extends TenantOwnedEntity {
  @Column({ name: 'campaign_id', type: 'uuid' })
  campaignId!: string;

  @Column({ type: 'bigint', transformer: moneyTransformer })
  amount!: number;

  @Column({ name: 'spent_on', type: 'date' })
  spentOn!: string;

  @Column({ type: 'varchar', length: 200, nullable: true })
  note!: string | null;
}
