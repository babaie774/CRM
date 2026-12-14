import type { WorkHours } from '@modules/base/core/domain/util';

import type { NameOf } from '../dto';

/** Who is who in the clinic, for the insurance add-on screens (28.14). */
export interface ClinicStaffPort {
  userId(): string;
  isManager(): boolean;
  /** Throws unless this member may read clinical data. */
  assertClinical(): Promise<void>;
  assertDoctor(userId: string): Promise<void>;
  assertContact(contactId: string): Promise<void>;
  userNames(ids: (string | null)[]): Promise<NameOf>;
  /** The patient of a visit; throws when the visit is unknown. */
  visitContactId(visitId: string): Promise<string>;
}
export const CLINIC_STAFF_PORT = Symbol('CLINIC_STAFF_PORT');

export interface ClinicSlot {
  startsAt: Date;
  endsAt: Date;
}

export interface ClinicBookingInput {
  contactId: string;
  doctorUserId: string;
  serviceId: string;
  startsAt: Date;
}

/** Bookings made outside the panel, such as online booking sites (28.15). */
export interface ClinicBookingPort {
  /** The clinic booking id. */
  book(input: ClinicBookingInput): Promise<string>;
  /** Throws unless the service exists and is active. */
  assertService(serviceId: string): Promise<void>;
  /** Cancelled for the patient, with no late fee. */
  cancel(bookingId: string): Promise<void>;
  /** Free times of one doctor for one service in these working hours. */
  freeSlots(
    doctorUserId: string,
    serviceId: string,
    hours: Omit<WorkHours, 'userIds' | 'minutes'>
  ): Promise<ClinicSlot[]>;
}
export const CLINIC_BOOKING_PORT = Symbol('CLINIC_BOOKING_PORT');
