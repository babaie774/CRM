import { PackageKey } from '@modules/base/auth/domain/enum';
import { normalizePhone } from '@modules/base/core/domain/util';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  CLINIC_BOOKING_PORT,
  ClinicBookingPort,
} from '@modules/clinic/use-case/port';
import {
  CONTACT_INTAKE_PORT,
  ContactIntakePort,
} from '@modules/contact/use-case/port';
import {
  TENANT_LOOKUP_PORT,
  TenantLookupPort,
} from '@modules/tenant/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  BOOKING_LINK_ERROR_MAX_LENGTH,
  BOOKING_LINK_MESSAGES as M,
  BOOKING_LINK_TOKEN_PATTERN,
} from '../../domain/constant';
import { BookingLink, BookingLinkEvent } from '../../domain/entity';
import { BookingLinkEventStatus as Status } from '../../domain/enum';
import {
  BOOKING_LINK_REPOSITORY_TOKEN,
  BOOKING_LINK_STORE_PORT,
  BookingLinkRepositoryPort,
  BookingLinkStorePort,
} from '../../domain/interface';
import {
  IncomingBooking,
  parseBookings,
  secretMatches,
} from '../../domain/util';
import { BookingIntakeResponseDto, FreeSlotResponseDto } from '../dto';

type Outcome = { status: Status; error: string | null };

const reasonOf = (caught: unknown): string =>
  (caught instanceof Error ? caught.message : String(caught)).slice(
    0,
    BOOKING_LINK_ERROR_MAX_LENGTH
  );

/**
 * Bookings sent by Paziresh24, Nobat or a bridge go on the clinic calendar,
 * cancels free the time again, and the site reads the free times (28.15).
 */
@Injectable()
export class BookingLinkIntakeService {
  constructor(
    @Inject(BOOKING_LINK_STORE_PORT)
    private readonly store: BookingLinkStorePort,
    @Inject(BOOKING_LINK_REPOSITORY_TOKEN)
    private readonly links: BookingLinkRepositoryPort,
    @Inject(CLINIC_BOOKING_PORT) private readonly clinic: ClinicBookingPort,
    @Inject(CONTACT_INTAKE_PORT) private readonly contacts: ContactIntakePort,
    @Inject(TENANT_LOOKUP_PORT) private readonly tenants: TenantLookupPort,
    private readonly context: RequestContextService
  ) {}

  async receive(
    token: string,
    body: unknown,
    secret: string | undefined
  ): Promise<BookingIntakeResponseDto> {
    const link = await this.trusted(token, secret);
    return this.context.runAsTenantSystem(link.tenantId, async () => {
      const result = {
        received: 0,
        booked: 0,
        cancelled: 0,
        duplicates: 0,
        failed: 0,
      };
      let lastError: string | null = null;
      for (const booking of parseBookings(body)) {
        result.received += 1;
        const outcome = await this.take(link, booking);
        if (outcome.status === Status.BOOKED) result.booked += 1;
        if (outcome.status === Status.CANCELLED) result.cancelled += 1;
        if (outcome.status === Status.DUPLICATE) result.duplicates += 1;
        if (outcome.status === Status.FAILED) {
          result.failed += 1;
          lastError = outcome.error;
        }
      }
      await this.links.markReceived(link.id, result.booked, lastError);
      return result;
    });
  }

  async slots(
    token: string,
    secret: string | undefined,
    doctorRef?: string
  ): Promise<FreeSlotResponseDto[]> {
    const link = await this.trusted(token, secret);
    return this.context.runAsTenantSystem(link.tenantId, async () => {
      const doctors = link.doctors.filter(
        doctor => !doctorRef || doctor.ref === doctorRef
      );
      const slots: FreeSlotResponseDto[] = [];
      for (const doctor of doctors) {
        const free = await this.clinic.freeSlots(
          doctor.userId,
          link.serviceId,
          link.hours
        );
        slots.push(
          ...free.map(slot => ({
            doctorRef: doctor.ref,
            startsAt: slot.startsAt.toISOString(),
            endsAt: slot.endsAt.toISOString(),
          }))
        );
      }
      await this.links.markPulled(link.id);
      return slots;
    });
  }

  /** One booking or cancel: a repeat is skipped, an unusable one kept as failed. */
  private async take(
    link: BookingLink,
    booking: IncomingBooking
  ): Promise<Outcome> {
    const events = this.store.of(BookingLinkEvent);
    const seen = await events.findOne({
      linkId: link.id,
      externalId: booking.externalId,
    });
    if (booking.isCancel) return this.cancel(seen);
    if (seen && seen.status !== Status.FAILED) {
      return { status: Status.DUPLICATE, error: null };
    }
    let bookingId: string | null = null;
    let error: string | null = null;
    try {
      bookingId = await this.book(link, booking);
    } catch (caught) {
      error = reasonOf(caught);
    }
    const values = {
      status: bookingId ? Status.BOOKED : Status.FAILED,
      bookingId,
      contactName: booking.name,
      startsAt: booking.startsAt,
      error,
    };
    if (seen) await events.save(Object.assign(seen, values));
    else
      await events.create({
        linkId: link.id,
        externalId: booking.externalId,
        ...values,
      });
    return { status: values.status, error };
  }

  private async book(
    link: BookingLink,
    booking: IncomingBooking
  ): Promise<string> {
    const doctor = link.doctors.find(item => item.ref === booking.doctorRef);
    if (!doctor) throw new Error(M.DOCTOR_UNKNOWN);
    if (!booking.phone) throw new Error(M.PHONE_MISSING);
    if (!booking.startsAt) throw new Error(M.TIME_MISSING);
    const contact = await this.contacts.findOrCreate({
      name: booking.name ?? booking.phone,
      phone: normalizePhone(booking.phone),
      source: link.name,
    });
    return this.clinic.book({
      contactId: contact.id,
      doctorUserId: doctor.userId,
      serviceId: link.serviceId,
      startsAt: booking.startsAt,
    });
  }

  private async cancel(seen: BookingLinkEvent | null): Promise<Outcome> {
    if (seen?.status === Status.CANCELLED) {
      return { status: Status.DUPLICATE, error: null };
    }
    if (seen?.status !== Status.BOOKED || !seen.bookingId) {
      return { status: Status.FAILED, error: M.NOTHING_TO_CANCEL };
    }
    try {
      await this.clinic.cancel(seen.bookingId);
    } catch (caught) {
      return { status: Status.FAILED, error: reasonOf(caught) };
    }
    seen.status = Status.CANCELLED;
    await this.store.of(BookingLinkEvent).save(seen);
    return { status: Status.CANCELLED, error: null };
  }

  /** Unknown, inactive, wrong secret or no clinic add-on: refused. */
  private async trusted(
    token: string,
    secret: string | undefined
  ): Promise<BookingLink> {
    const link = BOOKING_LINK_TOKEN_PATTERN.test(token)
      ? await this.links.findByToken(token)
      : null;
    const access = link
      ? await this.tenants.findAccessById(link.tenantId)
      : null;
    if (
      !link?.isActive ||
      !access?.isActive ||
      !access.packages.includes(PackageKey.CLINIC)
    ) {
      throw AppException.notFound(M.NOT_FOUND);
    }
    const saved = await this.context.runAsTenantSystem(link.tenantId, () =>
      this.links.findSecret(link.id)
    );
    if (!secretMatches(secret, saved)) {
      throw AppException.forbidden(M.BAD_SECRET);
    }
    return link;
  }
}
