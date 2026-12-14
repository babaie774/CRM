import {
  APPOINTMENT_BOOKING_PORT,
  AppointmentBookingPort,
} from '@modules/appointment/use-case/port';
import { freeSlots, WorkHours } from '@modules/base/core/domain/util';

import { Inject, Injectable } from '@nestjs/common';

import { MS_IN_DAY } from '../../domain/constant';
import { NameOf } from '../dto';
import {
  ClinicBookingInput,
  ClinicBookingPort,
  ClinicSlot,
  ClinicStaffPort,
} from '../port';

import { ClinicAccessService } from './clinic-access.service';
import { ClinicBookingService } from './clinic-booking.service';
import { VisitService } from './visit.service';

/** What the clinic's sister add-ons may use (28.14, 28.15). */
@Injectable()
export class ClinicLinkAdapter implements ClinicStaffPort, ClinicBookingPort {
  constructor(
    private readonly access: ClinicAccessService,
    private readonly visits: VisitService,
    private readonly bookings: ClinicBookingService,
    @Inject(APPOINTMENT_BOOKING_PORT)
    private readonly calendar: AppointmentBookingPort
  ) {}

  userId(): string {
    return this.access.userId();
  }

  isManager(): boolean {
    return this.access.isManager();
  }

  assertClinical(): Promise<void> {
    return this.access.assertClinical();
  }

  assertDoctor(userId: string): Promise<void> {
    return this.access.assertDoctor(userId);
  }

  assertContact(contactId: string): Promise<void> {
    return this.access.assertContact(contactId);
  }

  userNames(ids: (string | null)[]): Promise<NameOf> {
    return this.access.userNames(ids);
  }

  async visitContactId(visitId: string): Promise<string> {
    return (await this.visits.get(visitId)).contactId;
  }

  async book(input: ClinicBookingInput): Promise<string> {
    const booking = await this.bookings.create({
      contactId: input.contactId,
      doctorUserId: input.doctorUserId,
      serviceId: input.serviceId,
      startsAt: input.startsAt.toISOString(),
    });
    return booking.id;
  }

  async assertService(serviceId: string): Promise<void> {
    await this.access.activeService(serviceId);
  }

  async cancel(bookingId: string): Promise<void> {
    await this.bookings.cancel(bookingId, { isByClinic: true });
  }

  async freeSlots(
    doctorUserId: string,
    serviceId: string,
    hours: Omit<WorkHours, 'userIds' | 'minutes'>
  ): Promise<ClinicSlot[]> {
    await this.access.assertDoctor(doctorUserId);
    const service = await this.access.activeService(serviceId);
    const now = new Date();
    const until = new Date(now.getTime() + (hours.daysAhead + 1) * MS_IN_DAY);
    const busy = await this.calendar.busy([doctorUserId], now, until);
    const taken = busy.map(item => ({
      userId: item.providerUserId,
      startsAt: item.startsAt,
      endsAt: item.endsAt,
    }));
    return freeSlots(
      { ...hours, userIds: [doctorUserId], minutes: service.durationMinutes },
      taken,
      now
    ).map(slot => ({ startsAt: slot.startsAt, endsAt: slot.endsAt }));
  }
}
