import { moneyTransformer } from '@modules/base/repository/domain/transformer';

import {
  Column,
  CreateDateColumn,
  Entity,
  Generated,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';

import {
  BillingPeriod,
  SubscriptionInvoiceStatus,
  SubscriptionPaymentMethod,
} from '../enum';

/** What a tenant owes the vendor for one period (29.03). Platform table. */
@Entity('subscription_invoice')
@Index('idx_subscription_invoice_tenant', ['tenantId', 'createdAt'])
export class SubscriptionInvoice {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'int', unique: true })
  @Generated('increment')
  number!: number;

  @Column({ name: 'tenant_id', type: 'uuid' })
  tenantId!: string;

  @Column({ name: 'subscription_id', type: 'uuid' })
  subscriptionId!: string;

  @Column({ name: 'plan_id', type: 'uuid' })
  planId!: string;

  /** Plan name when issued; the plan may be renamed later. */
  @Column({ name: 'plan_name', type: 'varchar', length: 80 })
  planName!: string;

  @Column({ type: 'varchar', length: 10 })
  period!: BillingPeriod;

  /** Rials. */
  @Column({ type: 'bigint', transformer: moneyTransformer })
  amount!: number;

  @Column({
    type: 'varchar',
    length: 10,
    default: SubscriptionInvoiceStatus.OPEN,
  })
  status!: SubscriptionInvoiceStatus;

  @Column({ name: 'due_at', type: 'date' })
  dueAt!: string;

  /** Set when paid: the period this payment covers. */
  @Column({ name: 'period_start', type: 'date', nullable: true })
  periodStart!: string | null;

  @Column({ name: 'period_end', type: 'date', nullable: true })
  periodEnd!: string | null;

  /** Secret part of the pay link sent by SMS; works without login. */
  @Column({ name: 'pay_token', type: 'varchar', length: 64, unique: true })
  payToken!: string;

  @Column({
    name: 'gateway_authority',
    type: 'varchar',
    length: 64,
    nullable: true,
  })
  gatewayAuthority!: string | null;

  @Column({ name: 'gateway_ref', type: 'varchar', length: 64, nullable: true })
  gatewayRef!: string | null;

  @Column({ type: 'varchar', length: 10, nullable: true })
  method!: SubscriptionPaymentMethod | null;

  @Column({ name: 'paid_at', type: 'timestamptz', nullable: true })
  paidAt!: Date | null;

  @Column({ type: 'varchar', length: 300, nullable: true })
  note!: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
