import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { NOTE_MAX_LENGTH } from '../constant/clinic.constants';
import { WaitlistStatus } from '../enum';

/** Someone who wants an earlier or any slot with a doctor or service (25.11). */
@Entity('clinic_waitlist')
@Index('idx_clinic_waitlist_status', ['tenantId', 'status', 'createdAt'])
export class ClinicWaitlist extends TenantOwnedEntity {
  @Column({ name: 'contact_id', type: 'uuid' })
  contactId!: string;

  @Column({ name: 'doctor_user_id', type: 'uuid', nullable: true })
  doctorUserId!: string | null;

  @Column({ name: 'service_id', type: 'uuid', nullable: true })
  serviceId!: string | null;

  @Column({ type: 'varchar', length: NOTE_MAX_LENGTH, nullable: true })
  note!: string | null;

  @Column({ type: 'varchar', length: 10, default: WaitlistStatus.WAITING })
  status!: WaitlistStatus;

  /** The freed slot offered last, if any. */
  @Column({ name: 'offered_starts_at', type: 'timestamptz', nullable: true })
  offeredStartsAt!: Date | null;

  @Column({ name: 'offered_at', type: 'timestamptz', nullable: true })
  offeredAt!: Date | null;
}
