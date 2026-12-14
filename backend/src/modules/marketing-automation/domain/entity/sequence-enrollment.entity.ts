import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { EnrollmentStatus, EnrollmentStopReason } from '../enum';

/** One contact going through a sequence; at most one active per pair. */
@Entity('sequence_enrollment')
@Index(
  'uq_sequence_enrollment_active',
  ['tenantId', 'sequenceId', 'contactId'],
  {
    unique: true,
    where: `"status" = 'active' AND "deleted_at" IS NULL`,
  }
)
@Index('idx_sequence_enrollment_due', ['status', 'nextRunAt'])
@Index('idx_sequence_enrollment_contact', ['tenantId', 'contactId'])
export class SequenceEnrollment extends TenantOwnedEntity {
  @Column({ name: 'sequence_id', type: 'uuid' })
  sequenceId!: string;

  @Column({ name: 'contact_id', type: 'uuid' })
  contactId!: string;

  /** Who gets the tasks; null falls back to the contact's owner. */
  @Column({ name: 'owner_user_id', type: 'uuid', nullable: true })
  ownerUserId!: string | null;

  @Column({ name: 'related_type', type: 'varchar', length: 30, nullable: true })
  relatedType!: string | null;

  @Column({ name: 'related_id', type: 'uuid', nullable: true })
  relatedId!: string | null;

  @Column({ name: 'step_index', type: 'int', default: 0 })
  stepIndex!: number;

  @Column({ name: 'next_run_at', type: 'timestamptz', nullable: true })
  nextRunAt!: Date | null;

  @Column({ type: 'varchar', length: 10, default: EnrollmentStatus.ACTIVE })
  status!: EnrollmentStatus;

  @Column({ name: 'stop_reason', type: 'varchar', length: 16, nullable: true })
  stopReason!: EnrollmentStopReason | null;
}
