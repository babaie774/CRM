import {
  APPOINTMENT_BOOKING_PORT,
  AppointmentBookingPort,
} from '@modules/appointment/use-case/port';
import { AppException } from '@modules/base/error-monitoring/domain/exception';

import { Inject, Injectable } from '@nestjs/common';

import {
  CLINIC_MESSAGES,
  LIST_LIMIT,
  MS_IN_MINUTE,
} from '../../domain/constant';
import { ClinicBooking } from '../../domain/entity';
import {
  BookingStatus,
  DepositStatus,
  WalletEntryKind,
} from '../../domain/enum';
import {
  BOOKING_REPOSITORY_TOKEN,
  BookingRepositoryPort,
} from '../../domain/interface';
import { cancelOutcome, isLateChange } from '../../domain/util';
import {
  BookingRangeQueryRequestDto,
  BookingResponseDto,
  CancelBookingRequestDto,
  CancelResultResponseDto,
  CreateBookingRequestDto,
  RescheduleRequestDto,
} from '../dto';

import { ClinicAccessService } from './clinic-access.service';
import { ClinicSetupService } from './clinic-setup.service';
import { WaitlistService } from './waitlist.service';
import { WalletService } from './wallet.service';

const RELATED = 'clinic_booking';

/**
 * Clinic bookings on the shared calendar, with deposit (25.13), cancel and
 * move rules (25.12) and the waiting list on a freed slot (25.11).
 */
@Injectable()
export class ClinicBookingService {
  constructor(
    @Inject(BOOKING_REPOSITORY_TOKEN)
    private readonly store: BookingRepositoryPort,
    @Inject(APPOINTMENT_BOOKING_PORT)
    private readonly calendar: AppointmentBookingPort,
    private readonly access: ClinicAccessService,
    private readonly setup: ClinicSetupService,
    private readonly wallet: WalletService,
    private readonly waitlist: WaitlistService
  ) {}

  async list(
    query: BookingRangeQueryRequestDto
  ): Promise<BookingResponseDto[]> {
    const rows = await this.store.listBookings(
      {
        from: new Date(query.from),
        to: new Date(query.to),
        doctorUserId: query.doctorUserId,
        contactId: query.contactId,
      },
      LIST_LIMIT
    );
    return this.toResponses(rows);
  }

  async create(body: CreateBookingRequestDto): Promise<BookingResponseDto> {
    await this.access.assertContact(body.contactId);
    await this.access.assertDoctor(body.doctorUserId);
    const service = await this.access.activeService(body.serviceId);
    const startsAt = new Date(body.startsAt);
    if (startsAt <= new Date()) {
      throw AppException.badRequest(CLINIC_MESSAGES.BOOKING_IN_PAST);
    }
    const endsAt = new Date(
      startsAt.getTime() + service.durationMinutes * MS_IN_MINUTE
    );
    const slot = await this.calendar.book({
      title: service.name,
      startsAt,
      endsAt,
      providerUserId: body.doctorUserId,
      contactId: body.contactId,
    });
    const paid = body.depositPaid ?? 0;
    const row = await this.store.createBooking({
      appointmentId: slot.id,
      contactId: body.contactId,
      doctorUserId: body.doctorUserId,
      serviceId: service.id,
      startsAt,
      endsAt,
      depositAmount: paid,
      depositStatus: paid > 0 ? DepositStatus.PAID : DepositStatus.NONE,
      waitlistId: body.waitlistId ?? null,
    });
    if (paid >= service.depositAmount)
      await this.calendar.setStatus(slot.id, 'confirmed');
    if (body.waitlistId) await this.waitlist.markBooked(body.waitlistId);
    return (await this.toResponses([row]))[0];
  }

  async getActive(id: string): Promise<ClinicBooking> {
    const row = await this.store.findBooking(id);
    if (!row) throw AppException.notFound(CLINIC_MESSAGES.BOOKING_NOT_FOUND);
    if (row.status !== BookingStatus.BOOKED) {
      throw AppException.badRequest(CLINIC_MESSAGES.BOOKING_CLOSED);
    }
    return row;
  }

  /** The deposit paid at the desk confirms the booking. */
  async deposit(id: string, amount: number): Promise<BookingResponseDto> {
    const row = await this.getActive(id);
    if (row.depositStatus !== DepositStatus.NONE) {
      throw AppException.badRequest(CLINIC_MESSAGES.DEPOSIT_EXISTS);
    }
    row.depositAmount = amount;
    row.depositStatus = DepositStatus.PAID;
    const saved = await this.store.saveBooking(row);
    await this.calendar.setStatus(row.appointmentId, 'confirmed');
    return (await this.toResponses([saved]))[0];
  }

  async reschedule(
    id: string,
    body: RescheduleRequestDto
  ): Promise<BookingResponseDto> {
    const row = await this.getActive(id);
    const settings = await this.setup.load();
    const isByClinic = Boolean(body.isByClinic);
    if (!isByClinic && row.rescheduleCount >= settings.maxReschedules) {
      throw AppException.badRequest(CLINIC_MESSAGES.RESCHEDULE_LIMIT);
    }
    if (
      !isByClinic &&
      isLateChange(row.startsAt, new Date(), settings.cancelHours)
    ) {
      throw AppException.badRequest(CLINIC_MESSAGES.RESCHEDULE_LATE);
    }
    const startsAt = new Date(body.startsAt);
    if (startsAt <= new Date()) {
      throw AppException.badRequest(CLINIC_MESSAGES.BOOKING_IN_PAST);
    }
    const length = row.endsAt.getTime() - row.startsAt.getTime();
    const freed = { ...row };
    await this.calendar.reschedule(
      row.appointmentId,
      startsAt,
      new Date(startsAt.getTime() + length)
    );
    row.startsAt = startsAt;
    row.endsAt = new Date(startsAt.getTime() + length);
    if (!isByClinic) row.rescheduleCount += 1;
    const saved = await this.store.saveBooking(row);
    await this.waitlist.offerSlot(freed, settings.offerCount);
    return (await this.toResponses([saved]))[0];
  }

  async cancel(
    id: string,
    body: CancelBookingRequestDto
  ): Promise<CancelResultResponseDto> {
    const row = await this.getActive(id);
    const settings = await this.setup.load();
    const outcome = cancelOutcome({
      startsAt: row.startsAt,
      now: new Date(),
      cancelHours: settings.cancelHours,
      isByClinic: Boolean(body.isByClinic),
      depositStatus: row.depositStatus,
      depositAmount: row.depositAmount,
      lateFee: settings.lateCancelFee,
    });
    await this.calendar.setStatus(row.appointmentId, 'cancelled');
    row.status = outcome.isLate
      ? BookingStatus.LATE_CANCELLED
      : BookingStatus.CANCELLED;
    row.depositStatus = outcome.deposit;
    const saved = await this.store.saveBooking(row);
    const related = {
      contactId: row.contactId,
      relatedType: RELATED,
      relatedId: row.id,
    };
    if (outcome.refund > 0) {
      await this.wallet.move({
        ...related,
        kind: WalletEntryKind.DEPOSIT,
        amount: outcome.refund,
        note: CLINIC_MESSAGES.DEPOSIT_REFUND_NOTE,
      });
    }
    if (outcome.fee > 0) {
      await this.wallet.move({
        ...related,
        kind: WalletEntryKind.PENALTY,
        amount: outcome.fee,
        note: CLINIC_MESSAGES.LATE_CANCEL_NOTE,
      });
    }
    const offered = await this.waitlist.offerSlot(saved, settings.offerCount);
    const [response] = await this.toResponses([saved]);
    return {
      ...response,
      isLate: outcome.isLate,
      fee: outcome.fee,
      refund: outcome.refund,
      offered,
    };
  }

  /** A no-show keeps the deposit. */
  async noShow(id: string): Promise<BookingResponseDto> {
    const row = await this.getActive(id);
    await this.calendar.setStatus(row.appointmentId, 'no_show');
    row.status = BookingStatus.NO_SHOW;
    if (row.depositStatus === DepositStatus.PAID)
      row.depositStatus = DepositStatus.FORFEITED;
    return (await this.toResponses([await this.store.saveBooking(row)]))[0];
  }

  /** On arrival: the paid deposit becomes wallet credit for the visit. */
  async markArrived(row: ClinicBooking): Promise<void> {
    if (row.startsAt <= new Date())
      await this.calendar.setStatus(row.appointmentId, 'attended');
    if (row.depositStatus === DepositStatus.PAID) {
      await this.wallet.move({
        contactId: row.contactId,
        kind: WalletEntryKind.DEPOSIT,
        amount: row.depositAmount,
        relatedType: RELATED,
        relatedId: row.id,
        note: CLINIC_MESSAGES.DEPOSIT_NOTE,
      });
      row.depositStatus = DepositStatus.APPLIED;
    }
    row.status = BookingStatus.CHECKED_IN;
    await this.store.saveBooking(row);
  }

  private async toResponses(
    rows: ClinicBooking[]
  ): Promise<BookingResponseDto[]> {
    const names = await this.access.names(
      rows.map(row => row.contactId),
      rows.map(row => row.doctorUserId)
    );
    return rows.map(row => BookingResponseDto.fromEntity(row, names));
  }
}
