import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { UpsellOfferStatus } from '../enum';

/** After a paid invoice holds one product, offer another (25.07). */
@Entity('upsell_rule')
export class UpsellRule extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: 80 })
  name!: string;

  @Column({ name: 'trigger_product_id', type: 'uuid' })
  triggerProductId!: string;

  @Column({ name: 'offer_product_id', type: 'uuid' })
  offerProductId!: string;

  /** What the seller says: why this fits the customer's need. */
  @Column({ type: 'text', nullable: true })
  pitch!: string | null;

  /** Days after payment before the offer is due. */
  @Column({ name: 'delay_days', type: 'int', default: 0 })
  delayDays!: number;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;
}

/** A VIP or add-on offer to one customer, from a rule or by hand (25.07). */
@Entity('upsell_offer')
@Index('ix_upsell_offer_owner', ['tenantId', 'ownerUserId', 'status'])
@Index('ix_upsell_offer_contact', ['tenantId', 'contactId'])
export class UpsellOffer extends TenantOwnedEntity {
  @Column({ name: 'contact_id', type: 'uuid' })
  contactId!: string;

  @Column({ name: 'offer_product_id', type: 'uuid' })
  offerProductId!: string;

  @Column({ name: 'rule_id', type: 'uuid', nullable: true })
  ruleId!: string | null;

  /** The paid invoice that raised it. */
  @Column({ name: 'invoice_id', type: 'uuid', nullable: true })
  invoiceId!: string | null;

  @Column({ name: 'owner_user_id', type: 'uuid' })
  ownerUserId!: string;

  @Column({ type: 'text', nullable: true })
  need!: string | null;

  @Column({ type: 'varchar', length: 12 })
  status!: UpsellOfferStatus;

  @Column({ name: 'due_at', type: 'timestamptz' })
  dueAt!: Date;

  @Column({ name: 'closed_at', type: 'timestamptz', nullable: true })
  closedAt!: Date | null;

  @Column({ name: 'close_note', type: 'text', nullable: true })
  closeNote!: string | null;
}
