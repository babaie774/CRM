import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';
import { moneyTransformer } from '@modules/base/repository/domain/transformer';

import { Column, Entity, Index } from 'typeorm';

import { NOTE_MAX_LENGTH } from '../constant/clinic.constants';
import { VisitSource, VisitStatus } from '../enum';

/**
 * One visit: a patient, a doctor and a service on one day (28.01, 28.04,
 * 28.11). Reception data only; clinical notes live in clinic_record.
 */
@Entity('clinic_visit')
@Index('idx_clinic_visit_day', ['tenantId', 'visitDay', 'doctorUserId'])
@Index('idx_clinic_visit_contact', ['tenantId', 'contactId'])
export class ClinicVisit extends TenantOwnedEntity {
  @Column({ name: 'contact_id', type: 'uuid' })
  contactId!: string;

  @Column({ name: 'doctor_user_id', type: 'uuid' })
  doctorUserId!: string;

  @Column({ name: 'service_id', type: 'uuid' })
  serviceId!: string;

  @Column({ type: 'varchar', length: 10 })
  source!: VisitSource;

  @Column({ name: 'booking_id', type: 'uuid', nullable: true })
  bookingId!: string | null;

  @Column({ name: 'referral_id', type: 'uuid', nullable: true })
  referralId!: string | null;

  @Column({ type: 'varchar', length: 12 })
  status!: VisitStatus;

  /** YYYY-MM-DD in UTC of check-in. */
  @Column({ name: 'visit_day', type: 'date' })
  visitDay!: string;

  @Column({ name: 'checked_in_at', type: 'timestamptz' })
  checkedInAt!: Date;

  @Column({ name: 'started_at', type: 'timestamptz', nullable: true })
  startedAt!: Date | null;

  @Column({ name: 'ended_at', type: 'timestamptz', nullable: true })
  endedAt!: Date | null;

  /** What reception may see: no clinical detail. */
  @Column({
    name: 'front_note',
    type: 'varchar',
    length: NOTE_MAX_LENGTH,
    nullable: true,
  })
  frontNote!: string | null;

  /** Rials left to pay for this visit (28.10). */
  @Column({
    name: 'amount_due',
    type: 'bigint',
    default: 0,
    transformer: moneyTransformer,
  })
  amountDue!: number;

  @Column({ name: 'needs_next_booking', type: 'boolean', default: false })
  needsNextBooking!: boolean;

  @Column({ name: 'next_in_days', type: 'int', nullable: true })
  nextInDays!: number | null;

  @Column({ name: 'invoice_id', type: 'uuid', nullable: true })
  invoiceId!: string | null;

  @Column({ name: 'next_booking_id', type: 'uuid', nullable: true })
  nextBookingId!: string | null;

  @Column({ name: 'closed_at', type: 'timestamptz', nullable: true })
  closedAt!: Date | null;
}
