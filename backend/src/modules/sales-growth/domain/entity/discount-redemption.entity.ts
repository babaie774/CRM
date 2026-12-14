import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';
import { moneyTransformer } from '@modules/base/repository/domain/transformer';

import { Column, Entity, Index } from 'typeorm';

/** One use of a discount code. */
@Entity('discount_redemption')
@Index('idx_discount_redemption_code', ['tenantId', 'codeId'])
export class DiscountRedemption extends TenantOwnedEntity {
  @Column({ name: 'code_id', type: 'uuid' })
  codeId!: string;

  @Column({ name: 'contact_id', type: 'uuid' })
  contactId!: string;

  @Column({ name: 'invoice_id', type: 'uuid', nullable: true })
  invoiceId!: string | null;

  /** Purchase amount before the discount, rials. */
  @Column({ type: 'bigint', transformer: moneyTransformer })
  amount!: number;

  @Column({ type: 'bigint', transformer: moneyTransformer })
  discount!: number;

  @Column({ name: 'redeemed_by_user_id', type: 'uuid' })
  redeemedByUserId!: string;
}
