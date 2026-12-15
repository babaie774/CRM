import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { FollowUpReason, FollowUpStatus } from '../enum';

/** A customer whose use fell, for the customer success owner (29.05). Platform table. */
@Entity('success_follow_up')
@Index('idx_success_follow_up_status', ['status', 'createdAt'])
@Index('idx_success_follow_up_tenant', ['tenantId', 'status'])
export class SuccessFollowUp {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'tenant_id', type: 'uuid' })
  tenantId!: string;

  @Column({ type: 'varchar', length: 20 })
  reason!: FollowUpReason;

  @Column({ name: 'active_users', type: 'int' })
  activeUsers!: number;

  @Column({ name: 'previous_active_users', type: 'int' })
  previousActiveUsers!: number;

  @Column({ name: 'owner_user_id', type: 'uuid', nullable: true })
  ownerUserId!: string | null;

  @Column({ type: 'varchar', length: 8, default: FollowUpStatus.OPEN })
  status!: FollowUpStatus;

  @Column({ type: 'varchar', length: 500, nullable: true })
  note!: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @Column({ name: 'done_at', type: 'timestamptz', nullable: true })
  doneAt!: Date | null;
}
