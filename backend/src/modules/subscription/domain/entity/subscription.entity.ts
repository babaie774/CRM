import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { DEFAULT_GRACE_DAYS } from '../constant';
import { BillingPeriod, SubscriptionStatus } from '../enum';

/** The one subscription of a tenant (29.02, 29.03). Platform table. */
@Entity('subscription')
export class Subscription {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'tenant_id', type: 'uuid', unique: true })
  tenantId!: string;

  @Column({ name: 'plan_id', type: 'uuid' })
  planId!: string;

  @Column({ type: 'varchar', length: 20 })
  status!: SubscriptionStatus;

  @Column({ type: 'varchar', length: 10, default: BillingPeriod.MONTHLY })
  period!: BillingPeriod;

  @Column({ name: 'trial_ends_at', type: 'date', nullable: true })
  trialEndsAt!: string | null;

  /** Last day of the paid period. */
  @Column({ name: 'current_period_end', type: 'date', nullable: true })
  currentPeriodEnd!: string | null;

  /** Issue the next invoice by itself before the period ends. */
  @Column({ name: 'is_auto_renew', type: 'boolean', default: true })
  isAutoRenew!: boolean;

  /** Days the tenant keeps working after an unpaid end. */
  @Column({ name: 'grace_days', type: 'int', default: DEFAULT_GRACE_DAYS })
  graceDays!: number;

  /** End date the trial reminder was already sent for. */
  @Column({ name: 'reminded_for', type: 'date', nullable: true })
  remindedFor!: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
