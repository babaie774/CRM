import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import {
  BOOKING_LINK_ERROR_MAX_LENGTH,
  BOOKING_LINK_NAME_MAX_LENGTH,
  BOOKING_LINK_REF_MAX_LENGTH,
} from '../constant';
import { BookingLinkEventStatus, BookingLinkKind } from '../enum';

/** A doctor's id on the booking site, and who that is here. */
export interface BookingLinkDoctor {
  ref: string;
  userId: string;
}

/** When the site may offer this clinic's free times, in Tehran time. */
export interface BookingLinkHours {
  /** JavaScript day numbers: 0 is Sunday, 6 is Saturday. */
  weekdays: number[];
  /** "HH:MM". */
  dayStart: string;
  dayEnd: string;
  daysAhead: number;
}

/** One online booking site that sends bookings and reads free times (28.15). */
@Entity({ name: 'clinic_booking_link' })
@Index('uq_clinic_booking_link_token', ['token'], { unique: true })
export class BookingLink extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: BOOKING_LINK_NAME_MAX_LENGTH })
  name!: string;

  @Column({ type: 'varchar', length: 20 })
  kind!: BookingLinkKind;

  @Column({ type: 'varchar', length: 64 })
  token!: string;

  /** Sent back in the x-webhook-secret header; write-only. */
  @Column({
    name: 'shared_secret',
    type: 'text',
    nullable: true,
    select: false,
  })
  sharedSecret!: string | null;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;

  /** The clinic service every booking from here is for. */
  @Column({ name: 'service_id', type: 'uuid' })
  serviceId!: string;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  doctors!: BookingLinkDoctor[];

  @Column({ type: 'jsonb' })
  hours!: BookingLinkHours;

  @Column({ name: 'booking_count', type: 'integer', default: 0 })
  bookingCount!: number;

  @Column({ name: 'last_received_at', type: 'timestamptz', nullable: true })
  lastReceivedAt!: Date | null;

  @Column({ name: 'last_pulled_at', type: 'timestamptz', nullable: true })
  lastPulledAt!: Date | null;

  @Column({
    name: 'last_error',
    type: 'varchar',
    length: BOOKING_LINK_ERROR_MAX_LENGTH,
    nullable: true,
  })
  lastError!: string | null;
}

/** Each booking the site sent, so a repeat is skipped and a cancel finds it. */
@Entity({ name: 'clinic_booking_link_event' })
@Index('uq_clinic_booking_link_event', ['linkId', 'externalId'], {
  unique: true,
})
export class BookingLinkEvent extends TenantOwnedEntity {
  @Column({ name: 'link_id', type: 'uuid' })
  linkId!: string;

  @Column({
    name: 'external_id',
    type: 'varchar',
    length: BOOKING_LINK_REF_MAX_LENGTH,
  })
  externalId!: string;

  @Column({ type: 'varchar', length: 20 })
  status!: BookingLinkEventStatus;

  @Column({ name: 'booking_id', type: 'uuid', nullable: true })
  bookingId!: string | null;

  @Column({
    name: 'contact_name',
    type: 'varchar',
    length: BOOKING_LINK_NAME_MAX_LENGTH,
    nullable: true,
  })
  contactName!: string | null;

  @Column({ name: 'starts_at', type: 'timestamptz', nullable: true })
  startsAt!: Date | null;

  @Column({
    type: 'varchar',
    length: BOOKING_LINK_ERROR_MAX_LENGTH,
    nullable: true,
  })
  error!: string | null;
}
