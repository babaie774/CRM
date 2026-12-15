import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { MessageVariant } from '../enum';

/** Who got which variant, so replies and sales can be compared (08.10). */
@Entity('campaign_message_recipient')
@Index('uq_campaign_message_recipient', ['messageId', 'contactId'], {
  unique: true,
})
export class CampaignMessageRecipient extends TenantOwnedEntity {
  @Column({ name: 'message_id', type: 'uuid' })
  messageId!: string;

  @Column({ name: 'contact_id', type: 'uuid' })
  contactId!: string;

  @Column({ type: 'varchar', length: 1 })
  variant!: MessageVariant;

  @Column({ name: 'is_sent', type: 'boolean', default: false })
  isSent!: boolean;
}
