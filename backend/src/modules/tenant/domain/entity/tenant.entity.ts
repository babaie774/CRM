import { PackageKey } from '@modules/base/auth/domain/enum';

import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { TenantStatus } from '../enum';

/** A customer business (16.01). Platform table: it has no tenant_id. */
@Entity('tenant')
export class Tenant {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 120 })
  name!: string;

  /** Short name typed on the login page. */
  @Column({ type: 'varchar', length: 40, unique: true })
  slug!: string;

  @Column({ type: 'text', array: true, default: () => "'{core}'" })
  packages!: PackageKey[];

  @Column({ type: 'varchar', length: 20, default: TenantStatus.ACTIVE })
  status!: TenantStatus;

  /** Seat limit of the subscription (16.12). */
  @Column({ name: 'max_users', type: 'int', default: 5 })
  maxUsers!: number;

  /** Attachment storage limit in megabytes (16.12). */
  @Column({ name: 'max_storage_mb', type: 'int', default: 1024 })
  maxStorageMb!: number;

  /** SMS limit per Jalali month (16.12). */
  @Column({ name: 'max_sms_per_month', type: 'int', default: 1000 })
  maxSmsPerMonth!: number;

  @Column({
    name: 'contact_phone',
    type: 'varchar',
    length: 20,
    nullable: true,
  })
  contactPhone!: string | null;

  @Column({ name: 'subscription_ends_at', type: 'date', nullable: true })
  subscriptionEndsAt!: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
