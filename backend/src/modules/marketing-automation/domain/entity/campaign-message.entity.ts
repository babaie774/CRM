import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { CampaignMessageStatus } from '../enum';

/** A scheduled SMS to a smart group, with an optional A/B variant (08.08, 08.10). */
@Entity('campaign_message')
@Index('idx_campaign_message_due', ['status', 'scheduledAt'])
@Index('idx_campaign_message_tenant', ['tenantId', 'scheduledAt'])
export class CampaignMessage extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: 80 })
  name!: string;

  @Column({ name: 'campaign_id', type: 'uuid', nullable: true })
  campaignId!: string | null;

  @Column({ name: 'segment_id', type: 'uuid' })
  segmentId!: string;

  @Column({ name: 'template_id', type: 'uuid' })
  templateId!: string;

  @Column({ name: 'variant_template_id', type: 'uuid', nullable: true })
  variantTemplateId!: string | null;

  /** Share of recipients that get the variant, 0 when there is none. */
  @Column({ name: 'variant_percent', type: 'smallint', default: 0 })
  variantPercent!: number;

  @Column({ name: 'scheduled_at', type: 'timestamptz' })
  scheduledAt!: Date;

  @Column({
    type: 'varchar',
    length: 10,
    default: CampaignMessageStatus.SCHEDULED,
  })
  status!: CampaignMessageStatus;

  @Column({ name: 'sent_at', type: 'timestamptz', nullable: true })
  sentAt!: Date | null;

  @Column({ name: 'created_by_user_id', type: 'uuid' })
  createdByUserId!: string;
}
