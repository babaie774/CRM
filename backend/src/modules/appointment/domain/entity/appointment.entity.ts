import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { AppointmentStatus } from '../enum';

/** A booked time with a staff member (17.05), attendance (17.06) and SMS reminder (17.09). */
@Entity('appointment')
@Index('idx_appointment_tenant_provider_time', [
  'tenantId',
  'providerUserId',
  'startsAt',
])
@Index('idx_appointment_tenant_contact', ['tenantId', 'contactId'])
@Index('idx_appointment_remind', ['remindAt'], {
  where: 'reminder_sent_at IS NULL AND deleted_at IS NULL',
})
export class Appointment extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: 200 })
  title!: string;

  @Column({ name: 'starts_at', type: 'timestamptz' })
  startsAt!: Date;

  @Column({ name: 'ends_at', type: 'timestamptz' })
  endsAt!: Date;

  @Column({ type: 'varchar', length: 12, default: AppointmentStatus.BOOKED })
  status!: AppointmentStatus;

  /** Staff member who gives the service. */
  @Column({ name: 'provider_user_id', type: 'uuid' })
  providerUserId!: string;

  @Column({ name: 'contact_id', type: 'uuid', nullable: true })
  contactId!: string | null;

  @Column({ type: 'varchar', length: 200, nullable: true })
  location!: string | null;

  @Column({ type: 'text', nullable: true })
  note!: string | null;

  @Column({ name: 'created_by_user_id', type: 'uuid' })
  createdByUserId!: string;

  /** Minutes before the start to text the customer; null = no reminder. */
  @Column({ name: 'reminder_minutes', type: 'int', nullable: true })
  reminderMinutes!: number | null;

  /** startsAt minus reminderMinutes, kept for the reminder job's index. */
  @Column({ name: 'remind_at', type: 'timestamptz', nullable: true })
  remindAt!: Date | null;

  @Column({ name: 'reminder_sent_at', type: 'timestamptz', nullable: true })
  reminderSentAt!: Date | null;

  @Column({ name: 'attendance_marked_at', type: 'timestamptz', nullable: true })
  attendanceMarkedAt!: Date | null;
}
