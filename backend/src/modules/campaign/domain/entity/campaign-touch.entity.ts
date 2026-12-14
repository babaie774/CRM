import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { TouchKind } from '../enum';

/**
 * One step on a customer's way in: an ad campaign, a referral or another
 * source. A customer keeps every touch, so an ad seen first and a friend's
 * referral later both get credit (25.08).
 */
@Entity('campaign_touch')
@Index('ix_campaign_touch_contact', ['tenantId', 'contactId', 'touchedAt'])
export class CampaignTouch extends TenantOwnedEntity {
  @Column({ name: 'contact_id', type: 'uuid' })
  contactId!: string;

  @Column({ name: 'lead_id', type: 'uuid', nullable: true })
  leadId!: string | null;

  @Column({ type: 'varchar', length: 10 })
  kind!: TouchKind;

  @Column({ name: 'campaign_id', type: 'uuid', nullable: true })
  campaignId!: string | null;

  @Column({ name: 'referrer_contact_id', type: 'uuid', nullable: true })
  referrerContactId!: string | null;

  /** Free source name, such as a fair or a website, for kind source. */
  @Column({ type: 'varchar', length: 60, nullable: true })
  source!: string | null;

  @Column({ name: 'touched_at', type: 'timestamptz' })
  touchedAt!: Date;

  @Column({ type: 'varchar', length: 200, nullable: true })
  note!: string | null;
}
