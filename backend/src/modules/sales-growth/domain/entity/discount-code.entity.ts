import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';
import { moneyTransformer } from '@modules/base/repository/domain/transformer';

import { Column, Entity, Index } from 'typeorm';

import { DiscountKind, DiscountStatus } from '../enum';

/** A discount code with dates, a use quota and allowed customers (25.09). */
@Entity('discount_code')
@Index('uq_discount_code_tenant_code', ['tenantId', 'code'], {
  unique: true,
  where: '"deleted_at" IS NULL',
})
export class DiscountCode extends TenantOwnedEntity {
  /** Upper case. */
  @Column({ type: 'varchar', length: 30 })
  code!: string;

  @Column({ type: 'varchar', length: 80 })
  name!: string;

  @Column({ type: 'varchar', length: 10 })
  kind!: DiscountKind;

  /** Percent (1-100) or rials, by kind. */
  @Column({ type: 'bigint', transformer: moneyTransformer })
  value!: number;

  @Column({ name: 'starts_on', type: 'date', nullable: true })
  startsOn!: string | null;

  @Column({ name: 'ends_on', type: 'date', nullable: true })
  endsOn!: string | null;

  /** Null = no limit. */
  @Column({ name: 'max_uses', type: 'int', nullable: true })
  maxUses!: number | null;

  @Column({ name: 'used_count', type: 'int', default: 0 })
  usedCount!: number;

  @Column({
    name: 'min_amount',
    type: 'bigint',
    nullable: true,
    transformer: moneyTransformer,
  })
  minAmount!: number | null;

  /** Empty = any customer. */
  @Column({ name: 'contact_ids', type: 'uuid', array: true, default: '{}' })
  contactIds!: string[];

  @Column({ type: 'varchar', length: 10 })
  status!: DiscountStatus;

  @Column({ name: 'created_by_user_id', type: 'uuid' })
  createdByUserId!: string;

  @Column({ name: 'decided_by_user_id', type: 'uuid', nullable: true })
  decidedByUserId!: string | null;
}
