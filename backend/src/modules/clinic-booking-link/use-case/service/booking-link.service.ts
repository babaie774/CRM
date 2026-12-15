import { randomBytes } from 'node:crypto';

import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { Page } from '@modules/base/repository/domain/interface';
import {
  CLINIC_BOOKING_PORT,
  CLINIC_STAFF_PORT,
  ClinicBookingPort,
  ClinicStaffPort,
} from '@modules/clinic/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  BOOKING_LINK_MESSAGES as M,
  BOOKING_LINK_SECRET_MIN_LENGTH,
  BOOKING_LINK_TOKEN_BYTES,
} from '../../domain/constant';
import { BookingLink, BookingLinkEvent } from '../../domain/entity';
import {
  BOOKING_LINK_REPOSITORY_TOKEN,
  BOOKING_LINK_STORE_PORT,
  BookingLinkRepositoryPort,
  BookingLinkStorePort,
} from '../../domain/interface';
import {
  BookingLinkEventQueryRequestDto,
  BookingLinkEventResponseDto,
  BookingLinkResponseDto,
  SaveBookingLinkRequestDto,
} from '../dto';

/** Managers connect online booking sites to the clinic calendar (28.15). */
@Injectable()
export class BookingLinkService {
  constructor(
    @Inject(BOOKING_LINK_STORE_PORT)
    private readonly store: BookingLinkStorePort,
    @Inject(BOOKING_LINK_REPOSITORY_TOKEN)
    private readonly links: BookingLinkRepositoryPort,
    @Inject(CLINIC_STAFF_PORT) private readonly staff: ClinicStaffPort,
    @Inject(CLINIC_BOOKING_PORT) private readonly clinic: ClinicBookingPort
  ) {}

  async findAll(): Promise<BookingLinkResponseDto[]> {
    const rows = await this.store
      .of(BookingLink)
      .findAll({}, { createdAt: 'ASC' });
    return Promise.all(rows.map(row => this.view(row)));
  }

  async save(
    input: SaveBookingLinkRequestDto,
    id?: string
  ): Promise<BookingLinkResponseDto> {
    const current = id ? await this.get(id) : null;
    const secret =
      input.sharedSecret?.trim() ||
      (current ? await this.links.findSecret(current.id) : null);
    if ((secret?.length ?? 0) < BOOKING_LINK_SECRET_MIN_LENGTH) {
      throw AppException.badRequest(M.SECRET_REQUIRED);
    }
    if (input.hours.dayEnd <= input.hours.dayStart) {
      throw AppException.badRequest(M.HOURS_INVALID);
    }
    await this.clinic.assertService(input.serviceId);
    for (const doctor of input.doctors) {
      await this.staff.assertDoctor(doctor.userId);
    }
    const values = {
      name: input.name.trim(),
      kind: input.kind,
      isActive: input.isActive,
      serviceId: input.serviceId,
      doctors: input.doctors.map(doctor => ({
        ref: doctor.ref.trim(),
        userId: doctor.userId,
      })),
      hours: {
        weekdays: [...new Set(input.hours.weekdays)].sort(),
        dayStart: input.hours.dayStart,
        dayEnd: input.hours.dayEnd,
        daysAhead: input.hours.daysAhead,
      },
    };
    const table = this.store.of(BookingLink);
    const link = current
      ? await table.save(Object.assign(current, values))
      : await table.create({
          ...values,
          token: randomBytes(BOOKING_LINK_TOKEN_BYTES).toString('hex'),
        });
    await this.links.saveSecret(link.id, secret as string);
    return this.view(link);
  }

  async remove(id: string): Promise<void> {
    await this.get(id);
    await this.store.of(BookingLink).softDelete(id);
  }

  async events(
    id: string,
    query: BookingLinkEventQueryRequestDto
  ): Promise<Page<BookingLinkEventResponseDto>> {
    await this.get(id);
    const page = await this.store
      .of(BookingLinkEvent)
      .findPage({ linkId: id }, query.toPageRequest());
    return {
      ...page,
      items: page.items.map(event =>
        BookingLinkEventResponseDto.fromEntity(event)
      ),
    };
  }

  private async get(id: string): Promise<BookingLink> {
    const link = await this.store.of(BookingLink).findById(id);
    if (!link) throw AppException.notFound(M.NOT_FOUND);
    return link;
  }

  private async view(link: BookingLink): Promise<BookingLinkResponseDto> {
    const secret = await this.links.findSecret(link.id);
    return BookingLinkResponseDto.fromEntity(link, Boolean(secret));
  }
}
