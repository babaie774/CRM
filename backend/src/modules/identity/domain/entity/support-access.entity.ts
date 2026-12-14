import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { SupportAccessStatus } from '../enum';

/**
 * Platform staff may enter a tenant only after its owner approves, for a
 * limited time (29.06). Platform table: staff and the tenant owner read it.
 */
@Entity('support_access')
@Index('idx_support_access_tenant', ['tenantId', 'createdAt'])
@Index('idx_support_access_staff', ['staffId', 'createdAt'])
export class SupportAccess {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'tenant_id', type: 'uuid' })
  tenantId!: string;

  @Column({ name: 'staff_id', type: 'uuid' })
  staffId!: string;

  @Column({ type: 'varchar', length: 300 })
  reason!: string;

  /** How long the access lasts once approved. */
  @Column({ type: 'int' })
  hours!: number;

  @Column({ type: 'varchar', length: 20, default: SupportAccessStatus.PENDING })
  status!: SupportAccessStatus;

  @Column({ name: 'decided_by_user_id', type: 'uuid', nullable: true })
  decidedByUserId!: string | null;

  @Column({ name: 'decided_at', type: 'timestamptz', nullable: true })
  decidedAt!: Date | null;

  @Column({ name: 'expires_at', type: 'timestamptz', nullable: true })
  expiresAt!: Date | null;

  @Column({ name: 'last_entered_at', type: 'timestamptz', nullable: true })
  lastEnteredAt!: Date | null;

  @Column({ name: 'entry_count', type: 'int', default: 0 })
  entryCount!: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
