import { Injectable } from '@nestjs/common';

import { AppointmentStatus } from '../../domain/enum';
import { AppointmentResponseDto } from '../dto';
import {
  AppointmentBookingPort,
  BookingSlot,
  BookingStatusChange,
  BookSlotInput,
  BusyTime,
} from '../port';

import { AppointmentService } from './appointment.service';

const STATUS_OF: Record<BookingStatusChange, AppointmentStatus> = {
  confirmed: AppointmentStatus.CONFIRMED,
  attended: AppointmentStatus.ATTENDED,
  no_show: AppointmentStatus.NO_SHOW,
  cancelled: AppointmentStatus.CANCELLED,
};

const toSlot = (row: AppointmentResponseDto): BookingSlot => ({
  id: row.id,
  title: row.title,
  startsAt: row.startsAt,
  endsAt: row.endsAt,
  status: row.status,
  providerUserId: row.providerUserId,
  contactId: row.contactId,
});

/** The booking port over the appointment rules of this module. */
@Injectable()
export class AppointmentBookingService implements AppointmentBookingPort {
  constructor(private readonly appointments: AppointmentService) {}

  async book(input: BookSlotInput): Promise<BookingSlot> {
    return toSlot(
      await this.appointments.create({
        title: input.title,
        startsAt: input.startsAt.toISOString(),
        endsAt: input.endsAt.toISOString(),
        providerUserId: input.providerUserId,
        contactId: input.contactId,
        note: input.note ?? undefined,
        reminderMinutes: input.reminderMinutes ?? null,
      })
    );
  }

  async reschedule(
    id: string,
    startsAt: Date,
    endsAt: Date
  ): Promise<BookingSlot> {
    const current = await this.appointments.getOne(id);
    return toSlot(
      await this.appointments.update(id, {
        title: current.title,
        startsAt: startsAt.toISOString(),
        endsAt: endsAt.toISOString(),
        providerUserId: current.providerUserId,
        contactId: current.contactId,
        location: current.location ?? undefined,
        note: current.note ?? undefined,
        reminderMinutes: current.reminderMinutes,
      })
    );
  }

  async setStatus(
    id: string,
    status: BookingStatusChange
  ): Promise<BookingSlot> {
    return toSlot(await this.appointments.changeStatus(id, STATUS_OF[status]));
  }

  async find(id: string): Promise<BookingSlot> {
    return toSlot(await this.appointments.getOne(id));
  }

  async busy(
    providerUserIds: string[],
    from: Date,
    to: Date
  ): Promise<BusyTime[]> {
    const rows = await this.appointments.findBusy(providerUserIds, from, to);
    return rows.map(row => ({
      providerUserId: row.providerUserId,
      startsAt: row.startsAt,
      endsAt: row.endsAt,
    }));
  }
}
