import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';
import { moneyTransformer } from '@modules/base/repository/domain/transformer';

import { Column, Entity, Index } from 'typeorm';

import { BookingStatus, DepositStatus } from '../enum';

/**
 * A clinic booking on top of a calendar appointment: its service, deposit
 * and the cancel and move rules (25.12, 25.13).
 */
@Entity('clinic_booking')
@Index('uq_clinic_booking_appointment', ['tenantId', 'appointmentId'], {
  unique: true,
})
@Index('idx_clinic_booking_time', ['tenantId', 'startsAt'])
export class ClinicBooking extends TenantOwnedEntity {
  @Column({ name: 'appointment_id', type: 'uuid' })
  appointmentId!: string;

  @Column({ name: 'contact_id', type: 'uuid' })
  contactId!: string;

  @Column({ name: 'doctor_user_id', type: 'uuid' })
  doctorUserId!: string;

  @Column({ name: 'service_id', type: 'uuid' })
  serviceId!: string;

  @Column({ name: 'starts_at', type: 'timestamptz' })
  startsAt!: Date;

  @Column({ name: 'ends_at', type: 'timestamptz' })
  endsAt!: Date;

  @Column({ type: 'varchar', length: 14, default: BookingStatus.BOOKED })
  status!: BookingStatus;

  /** Rials paid to hold the slot. */
  @Column({
    name: 'deposit_amount',
    type: 'bigint',
    default: 0,
    transformer: moneyTransformer,
  })
  depositAmount!: number;

  @Column({
    name: 'deposit_status',
    type: 'varchar',
    length: 10,
    default: DepositStatus.NONE,
  })
  depositStatus!: DepositStatus;

  @Column({ name: 'reschedule_count', type: 'int', default: 0 })
  rescheduleCount!: number;

  @Column({ name: 'waitlist_id', type: 'uuid', nullable: true })
  waitlistId!: string | null;
}
