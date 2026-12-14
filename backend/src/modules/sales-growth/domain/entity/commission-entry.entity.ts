import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';
import {
  decimalTransformer,
  moneyTransformer,
} from '@modules/base/repository/domain/transformer';

import { Column, Entity, Index } from 'typeorm';

import { CommissionRole, CommissionStatus } from '../enum';

/** A share of a won deal for its owner, a helping expert or a referrer (25.06). */
@Entity('commission_entry')
@Index('idx_commission_entry_tenant_status', ['tenantId', 'status'])
@Index('uq_commission_entry_deal_owner', ['tenantId', 'dealId'], {
  unique: true,
  where: `"role" = 'owner' AND "deleted_at" IS NULL`,
})
export class CommissionEntry extends TenantOwnedEntity {
  @Column({ name: 'deal_id', type: 'uuid' })
  dealId!: string;

  @Column({ name: 'deal_title', type: 'varchar', length: 200 })
  dealTitle!: string;

  @Column({ type: 'varchar', length: 10 })
  role!: CommissionRole;

  /** Staff member; null for an outside referrer. */
  @Column({ name: 'user_id', type: 'uuid', nullable: true })
  userId!: string | null;

  @Column({
    name: 'referrer_name',
    type: 'varchar',
    length: 80,
    nullable: true,
  })
  referrerName!: string | null;

  @Column({
    type: 'numeric',
    precision: 5,
    scale: 2,
    transformer: decimalTransformer,
  })
  percent!: number;

  /** Deal value when the line was made, rials. */
  @Column({
    name: 'base_amount',
    type: 'bigint',
    transformer: moneyTransformer,
  })
  baseAmount!: number;

  @Column({ type: 'bigint', transformer: moneyTransformer })
  amount!: number;

  @Column({ type: 'varchar', length: 10 })
  status!: CommissionStatus;

  @Column({ name: 'paid_at', type: 'timestamptz', nullable: true })
  paidAt!: Date | null;
}
