import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';
import { moneyTransformer } from '@modules/base/repository/domain/transformer';

import { Column, Entity, Index } from 'typeorm';

import { PaymentDirection, PaymentMethod } from '../enum';

/** Money received from or paid back to a contact (18.06, 18.07). */
@Entity('payment')
@Index('idx_payment_tenant_contact', ['tenantId', 'contactId', 'paidAt'])
export class Payment extends TenantOwnedEntity {
  @Column({ name: 'contact_id', type: 'uuid' })
  contactId!: string;

  @Column({ type: 'varchar', length: 10 })
  direction!: PaymentDirection;

  @Column({ type: 'bigint', transformer: moneyTransformer })
  amount!: number;

  @Column({ type: 'varchar', length: 12 })
  method!: PaymentMethod;

  @Column({ name: 'paid_at', type: 'timestamptz' })
  paidAt!: Date;

  /** Bank tracking code, cheque number ... */
  @Column({ type: 'varchar', length: 80, nullable: true })
  reference!: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  note!: string | null;

  @Column({
    name: 'allocated_amount',
    type: 'bigint',
    default: 0,
    transformer: moneyTransformer,
  })
  allocatedAmount!: number;

  @Column({ name: 'owner_user_id', type: 'uuid' })
  ownerUserId!: string;
}
