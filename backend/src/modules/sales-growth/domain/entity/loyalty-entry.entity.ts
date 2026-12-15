import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { LoyaltyReason } from '../enum';

/** Points a customer earned or lost (25.23); the balance is their sum. */
@Entity('loyalty_entry')
@Index('idx_loyalty_entry_contact', ['tenantId', 'contactId'])
@Index('uq_loyalty_entry_payment', ['tenantId', 'paymentId', 'reason'], {
  unique: true,
  where: '"payment_id" IS NOT NULL AND "deleted_at" IS NULL',
})
export class LoyaltyEntry extends TenantOwnedEntity {
  @Column({ name: 'contact_id', type: 'uuid' })
  contactId!: string;

  @Column({ type: 'int' })
  points!: number;

  @Column({ type: 'varchar', length: 10 })
  reason!: LoyaltyReason;

  @Column({ name: 'payment_id', type: 'uuid', nullable: true })
  paymentId!: string | null;

  @Column({ type: 'varchar', length: 300, nullable: true })
  note!: string | null;

  @Column({ name: 'created_by_user_id', type: 'uuid', nullable: true })
  createdByUserId!: string | null;
}
