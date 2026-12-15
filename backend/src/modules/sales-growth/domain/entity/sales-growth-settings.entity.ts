import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';
import {
  decimalTransformer,
  moneyTransformer,
} from '@modules/base/repository/domain/transformer';

import { Column, Entity, Index } from 'typeorm';

import { LoyaltyTier } from '../interface/sales-growth.types';

/** One row per tenant: discount approval, commission split and loyalty rules. */
@Entity('sales_growth_settings')
@Index('uq_sales_growth_settings_tenant', ['tenantId'], { unique: true })
export class SalesGrowthSettings extends TenantOwnedEntity {
  /** An agent's percent code above this waits for a manager (10.06). Null = never. */
  @Column({ name: 'approval_percent', type: 'int', nullable: true })
  approvalPercent!: number | null;

  /** Same for fixed-amount codes, in rials. */
  @Column({
    name: 'approval_amount',
    type: 'bigint',
    nullable: true,
    transformer: moneyTransformer,
  })
  approvalAmount!: number | null;

  @Column({
    name: 'owner_percent',
    type: 'numeric',
    precision: 5,
    scale: 2,
    default: 0,
    transformer: decimalTransformer,
  })
  ownerPercent!: number;

  @Column({
    name: 'assist_percent',
    type: 'numeric',
    precision: 5,
    scale: 2,
    default: 0,
    transformer: decimalTransformer,
  })
  assistPercent!: number;

  @Column({
    name: 'referrer_percent',
    type: 'numeric',
    precision: 5,
    scale: 2,
    default: 0,
    transformer: decimalTransformer,
  })
  referrerPercent!: number;

  /** Rials paid for one loyalty point (25.23). Null = loyalty off. */
  @Column({
    name: 'rials_per_point',
    type: 'bigint',
    nullable: true,
    transformer: moneyTransformer,
  })
  rialsPerPoint!: number | null;

  @Column({ name: 'loyalty_tiers', type: 'jsonb', default: () => "'[]'" })
  loyaltyTiers!: LoyaltyTier[];
}
