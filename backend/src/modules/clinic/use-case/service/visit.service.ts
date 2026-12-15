import { AppException } from '@modules/base/error-monitoring/domain/exception';

import { Inject, Injectable } from '@nestjs/common';

import { CLINIC_MESSAGES } from '../../domain/constant';
import { ClinicVisit } from '../../domain/entity';
import { ClinicRole, VisitSource, VisitStatus } from '../../domain/enum';
import {
  VISIT_REPOSITORY_TOKEN,
  VisitRepositoryPort,
} from '../../domain/interface';
import { toDay } from '../../domain/util';
import {
  CheckInRequestDto,
  FinishVisitRequestDto,
  QueueQueryRequestDto,
  VisitResponseDto,
} from '../dto';

import { ClinicAccessService } from './clinic-access.service';
import { ClinicBookingService } from './clinic-booking.service';
import { ClinicSetupService } from './clinic-setup.service';
import { ReceptionNoticeService } from './reception-notice.service';

export interface NewVisit extends CheckInRequestDto {
  source: VisitSource;
  bookingId?: string;
  referralId?: string;
}

/**
 * The day at the clinic: reception checks in (28.01), each doctor works
 * through their queue (28.02) and hands the patient back (28.05, 28.10).
 */
@Injectable()
export class VisitService {
  constructor(
    @Inject(VISIT_REPOSITORY_TOKEN)
    private readonly visits: VisitRepositoryPort,
    private readonly access: ClinicAccessService,
    private readonly setup: ClinicSetupService,
    private readonly bookings: ClinicBookingService,
    private readonly reception: ReceptionNoticeService
  ) {}

  async checkIn(body: CheckInRequestDto): Promise<VisitResponseDto> {
    return this.toResponse(
      await this.open({ ...body, source: VisitSource.WALK_IN })
    );
  }

  /** A booked patient arrived: the visit takes the booking's doctor and service. */
  async checkInBooking(bookingId: string): Promise<VisitResponseDto> {
    const booking = await this.bookings.getActive(bookingId);
    const visit = await this.open({
      contactId: booking.contactId,
      doctorUserId: booking.doctorUserId,
      serviceId: booking.serviceId,
      source: VisitSource.BOOKING,
      bookingId: booking.id,
    });
    await this.bookings.markArrived(booking);
    return this.toResponse(visit);
  }

  /** Several visits a day are fine; each stays its own record (28.11). */
  async open(input: NewVisit): Promise<ClinicVisit> {
    await this.access.assertContact(input.contactId);
    await this.access.assertDoctor(input.doctorUserId);
    await this.access.activeService(input.serviceId);
    const settings = await this.setup.load();
    const now = new Date();
    return this.visits.createVisit({
      contactId: input.contactId,
      doctorUserId: input.doctorUserId,
      serviceId: input.serviceId,
      source: input.source,
      bookingId: input.bookingId ?? null,
      referralId: input.referralId ?? null,
      status: settings.hasWaitingStep
        ? VisitStatus.WAITING
        : VisitStatus.IN_VISIT,
      startedAt: settings.hasWaitingStep ? null : now,
      visitDay: toDay(now),
      checkedInAt: now,
      frontNote: input.note?.trim() || null,
    });
  }

  /** A doctor sees their own queue by default; reception picks a doctor or all. */
  async queue(query: QueueQueryRequestDto): Promise<VisitResponseDto[]> {
    const me = await this.access.me();
    const isDoctor = me?.role === ClinicRole.DOCTOR;
    const rows = await this.visits.listDay({
      day: query.day ?? toDay(new Date()),
      doctorUserId:
        query.doctorUserId ?? (isDoctor ? this.access.userId() : undefined),
    });
    return this.toResponses(rows);
  }

  async get(id: string): Promise<ClinicVisit> {
    const row = await this.visits.findVisit(id);
    if (!row) throw AppException.notFound(CLINIC_MESSAGES.VISIT_NOT_FOUND);
    return row;
  }

  async getOne(id: string): Promise<VisitResponseDto> {
    return this.toResponse(await this.get(id));
  }

  /** The doctor of the visit, or a manager on their behalf. */
  assertOwnVisit(row: ClinicVisit): void {
    if (row.doctorUserId !== this.access.userId() && !this.access.isManager()) {
      throw AppException.forbidden(CLINIC_MESSAGES.NOT_YOUR_VISIT);
    }
  }

  async start(id: string): Promise<VisitResponseDto> {
    const row = await this.inStatus(id, [VisitStatus.WAITING]);
    this.assertOwnVisit(row);
    row.status = VisitStatus.IN_VISIT;
    row.startedAt = new Date();
    return this.toResponse(await this.visits.saveVisit(row));
  }

  /** Ends the visit; anything to pay or book goes to reception (28.10). */
  async finish(
    id: string,
    body: FinishVisitRequestDto
  ): Promise<VisitResponseDto> {
    const row = await this.inStatus(id, [VisitStatus.IN_VISIT]);
    this.assertOwnVisit(row);
    const service = await this.access.findService(row.serviceId);
    const settings = await this.setup.load();
    row.amountDue =
      (body.isBilled ? (service?.price ?? 0) : 0) + (body.extraAmount ?? 0);
    row.nextInDays = body.nextInDays ?? null;
    row.needsNextBooking = row.nextInDays !== null;
    row.endedAt = new Date();
    const hasWork = row.amountDue > 0 || row.needsNextBooking;
    row.status =
      settings.hasCheckoutStep && hasWork
        ? VisitStatus.CHECKOUT
        : VisitStatus.CLOSED;
    if (row.status === VisitStatus.CLOSED) row.closedAt = row.endedAt;
    const saved = await this.visits.saveVisit(row);
    if (saved.status === VisitStatus.CHECKOUT)
      await this.reception.handoff(saved.id);
    return this.toResponse(saved);
  }

  async cancel(id: string): Promise<VisitResponseDto> {
    const row = await this.inStatus(id, [
      VisitStatus.WAITING,
      VisitStatus.IN_VISIT,
    ]);
    row.status = VisitStatus.CANCELLED;
    row.closedAt = new Date();
    return this.toResponse(await this.visits.saveVisit(row));
  }

  async inStatus(id: string, statuses: VisitStatus[]): Promise<ClinicVisit> {
    const row = await this.get(id);
    if (!statuses.includes(row.status)) {
      throw AppException.badRequest(CLINIC_MESSAGES.VISIT_STEP_INVALID);
    }
    return row;
  }

  async toResponse(row: ClinicVisit): Promise<VisitResponseDto> {
    return (await this.toResponses([row]))[0];
  }

  async toResponses(rows: ClinicVisit[]): Promise<VisitResponseDto[]> {
    const names = await this.access.names(
      rows.map(row => row.contactId),
      rows.map(row => row.doctorUserId)
    );
    return rows.map(row => VisitResponseDto.fromEntity(row, names));
  }
}
