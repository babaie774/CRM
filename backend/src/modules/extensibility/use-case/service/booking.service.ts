import { AuditService } from '@modules/base/audit/use-case/service';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { anyOf } from '@modules/base/repository/domain/type';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  CONTACT_REFERENCE_PORT,
  ContactReferencePort,
} from '@modules/contact/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  BOOKING_MAX_HOURS,
  EXT_AUDIT_BOOKING,
  EXTENSIBILITY_MESSAGES as MSG,
} from '../../domain/constant';
import { ResourceBooking, SharedResource } from '../../domain/entity';
import { BookingStatus } from '../../domain/enum';
import {
  EXT_QUERY_PORT,
  EXT_STORE_PORT,
  ExtQueryPort,
  ExtStorePort,
} from '../../domain/interface';
import {
  BookingQueryRequestDto,
  BookingResponseDto,
  CreateBookingRequestDto,
  ResourceResponseDto,
  SaveResourceRequestDto,
  toBooking,
  toResource,
} from '../dto';

const HOUR_MS = 3_600_000;

/** People, rooms and equipment booked together without clashes (24.10). */
@Injectable()
export class BookingService {
  constructor(
    @Inject(EXT_STORE_PORT) private readonly store: ExtStorePort,
    @Inject(EXT_QUERY_PORT) private readonly query: ExtQueryPort,
    @Inject(CONTACT_REFERENCE_PORT)
    private readonly contacts: ContactReferencePort,
    private readonly audit: AuditService,
    private readonly context: RequestContextService
  ) {}

  private get resources() {
    return this.store.of(SharedResource);
  }

  async listResources(): Promise<ResourceResponseDto[]> {
    return (await this.resources.findAll({}, { name: 'ASC' })).map(toResource);
  }

  async saveResource(
    id: string | null,
    input: SaveResourceRequestDto
  ): Promise<ResourceResponseDto> {
    const values = {
      name: input.name.trim(),
      kind: input.kind,
      userId: input.userId ?? null,
      isActive: input.isActive,
    };
    if (!id) return toResource(await this.resources.create(values));
    const row = await this.resources.findById(id);
    if (!row) throw AppException.notFound(MSG.RESOURCE_NOT_FOUND);
    return toResource(await this.resources.save(Object.assign(row, values)));
  }

  async list(query: BookingQueryRequestDto): Promise<BookingResponseDto[]> {
    const rows = await this.query.bookingsIn({
      from: new Date(query.from),
      to: new Date(query.to),
      resourceId: query.resourceId,
    });
    return rows.map(toBooking);
  }

  async create(input: CreateBookingRequestDto): Promise<BookingResponseDto> {
    const startsAt = new Date(input.startsAt);
    const endsAt = new Date(input.endsAt);
    const span = endsAt.getTime() - startsAt.getTime();
    if (span <= 0 || span > BOOKING_MAX_HOURS * HOUR_MS) {
      throw AppException.badRequest(MSG.BOOKING_TIME_INVALID);
    }
    const ids = [...new Set(input.resourceIds)];
    const active = await this.resources.count({
      id: anyOf(ids),
      isActive: true,
    });
    if (active !== ids.length) {
      throw AppException.badRequest(MSG.RESOURCE_NOT_FOUND);
    }
    if (input.contactId && !(await this.contacts.exists(input.contactId))) {
      throw AppException.badRequest(MSG.CONTACT_NOT_FOUND);
    }
    const result = await this.query.bookIfFree({
      title: input.title.trim(),
      startsAt,
      endsAt,
      resourceIds: ids,
      contactId: input.contactId ?? null,
      status: BookingStatus.BOOKED,
      notes: input.notes?.trim() || null,
      createdBy: this.context.getUserId(),
    });
    if (!result.booking) {
      throw AppException.conflict(
        MSG.BOOKING_CONFLICT(
          result.clashes.map(row => row.name).join(MSG.LIST_SEPARATOR)
        )
      );
    }
    await this.audit.recordChanges(EXT_AUDIT_BOOKING, {}, result.booking);
    return toBooking(result.booking);
  }

  async cancel(id: string): Promise<BookingResponseDto> {
    const bookings = this.store.of(ResourceBooking);
    const row = await bookings.findById(id);
    if (!row || row.status !== BookingStatus.BOOKED) {
      throw AppException.notFound(MSG.BOOKING_NOT_FOUND);
    }
    const before = { ...row };
    row.status = BookingStatus.CANCELLED;
    const saved = await bookings.save(row);
    await this.audit.recordChanges(EXT_AUDIT_BOOKING, before, saved);
    return toBooking(saved);
  }
}
