import { PackageKey } from '@modules/base/auth/domain/enum';
import { moneyTransformer } from '@modules/base/repository/domain/transformer';

import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { DEFAULT_TRIAL_DAYS } from '../constant';

/** A plan the vendor sells: packages, limits and prices (29.01, 16.12). Platform table. */
@Entity('subscription_plan')
export class SubscriptionPlan {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 30, unique: true })
  code!: string;

  @Column({ type: 'varchar', length: 80 })
  name!: string;

  @Column({ type: 'varchar', length: 300, nullable: true })
  description!: string | null;

  @Column({ type: 'text', array: true, default: () => "'{core}'" })
  packages!: PackageKey[];

  @Column({ name: 'max_users', type: 'int' })
  maxUsers!: number;

  @Column({ name: 'max_storage_mb', type: 'int' })
  maxStorageMb!: number;

  @Column({ name: 'max_sms_per_month', type: 'int' })
  maxSmsPerMonth!: number;

  /** Rials. */
  @Column({
    name: 'monthly_price',
    type: 'bigint',
    default: 0,
    transformer: moneyTransformer,
  })
  monthlyPrice!: number;

  /** Rials. */
  @Column({
    name: 'yearly_price',
    type: 'bigint',
    default: 0,
    transformer: moneyTransformer,
  })
  yearlyPrice!: number;

  @Column({ name: 'trial_days', type: 'int', default: DEFAULT_TRIAL_DAYS })
  trialDays!: number;

  /** Hidden plans stay on old customers but are not offered. */
  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
