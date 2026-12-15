import { AuditAction } from '@modules/base/audit/domain/enum';
import { AuditService } from '@modules/base/audit/use-case/service';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { Page } from '@modules/base/repository/domain/interface';

import { Inject, Injectable } from '@nestjs/common';

import {
  SERVICE_DELIVERY_MESSAGES as M,
  SD_AUDIT_SESSION,
  SD_GROUP_CAPACITY_MAX,
  SD_LIST_MAX,
} from '../../domain/constant';
import {
  GroupAttendee,
  GroupSession,
  ServiceCredit,
} from '../../domain/entity';
import { AttendanceStatus, GroupSessionStatus } from '../../domain/enum';
import {
  SD_STORE_PORT,
  ServiceDeliveryStorePort,
} from '../../domain/interface';
import {
  AddAttendeeRequestDto,
  CreditResponseDto,
  SaveCreditRequestDto,
  SaveSessionRequestDto,
  SessionDetailResponseDto,
  SessionQueryRequestDto,
  SessionResponseDto,
} from '../dto';

import { StaffAccessService } from './staff-access.service';

const toCredit = (row: ServiceCredit): CreditResponseDto => ({
  id: row.id,
  contactId: row.contactId,
  title: row.title,
  total: row.total,
  used: row.used,
  expiresAt: row.expiresAt,
});

/** One session for many people, with attendance and prepaid credits (25.18). */
@Injectable()
export class GroupSessionService {
  constructor(
    @Inject(SD_STORE_PORT) private readonly store: ServiceDeliveryStorePort,
    private readonly access: StaffAccessService,
    private readonly audit: AuditService
  ) {}

  async list(query: SessionQueryRequestDto): Promise<Page<SessionResponseDto>> {
    if (query.contactId) {
      const rows = await this.store
        .of(GroupAttendee)
        .findAll(
          { contactId: query.contactId },
          { createdAt: 'DESC' },
          SD_LIST_MAX
        );
      const sessions = (
        await Promise.all(
          rows.map(row => this.store.of(GroupSession).findById(row.sessionId))
        )
      ).filter((row): row is GroupSession => row !== null);
      return {
        items: await this.toResponses(sessions),
        total: sessions.length,
        page: 1,
        limit: SD_LIST_MAX,
      };
    }
    const page = await this.store
      .of(GroupSession)
      .findPage(
        query.isUpcoming ? { status: GroupSessionStatus.SCHEDULED } : {},
        query.toPageRequest()
      );
    return { ...page, items: await this.toResponses(page.items) };
  }

  async get(id: string): Promise<SessionDetailResponseDto> {
    const session = await this.find(id);
    const [summary] = await this.toResponses([session]);
    const attendees = await this.attendeesOf(id);
    const contacts = await this.access.contactNames(
      attendees.map(row => row.contactId)
    );
    const credits = await this.creditsById(
      attendees.flatMap(row => (row.creditId ? [row.creditId] : []))
    );
    return {
      ...summary,
      attendees: attendees.map(row => {
        const credit = row.creditId ? credits.get(row.creditId) : undefined;
        return {
          id: row.id,
          contactId: row.contactId,
          contactName: contacts.get(row.contactId) ?? null,
          status: row.status,
          creditId: row.creditId,
          creditTitle: credit?.title ?? null,
          creditLeft: credit ? credit.total - credit.used : null,
          isCreditUsed: row.isCreditUsed,
        };
      }),
    };
  }

  async save(
    id: string | null,
    input: SaveSessionRequestDto
  ): Promise<SessionDetailResponseDto> {
    const ownerUserId = await this.access.ownerFor(input.ownerUserId);
    const values = {
      title: input.title.trim(),
      startsAt: new Date(input.startsAt),
      endsAt: new Date(input.endsAt),
      capacity: input.capacity,
      ownerUserId,
      place: input.place?.trim() || null,
    };
    const table = this.store.of(GroupSession);
    if (!id) {
      const created = await table.create({
        ...values,
        status: GroupSessionStatus.SCHEDULED,
      });
      await this.audit.recordEvent({
        entityType: SD_AUDIT_SESSION,
        entityId: created.id,
        action: AuditAction.CREATE,
      });
      return this.get(created.id);
    }
    const session = await this.findEditable(id);
    const booked = (await this.attendeesOf(id)).length;
    if (input.capacity < booked) throw AppException.conflict(M.SESSION_FULL);
    const before = { ...session };
    Object.assign(session, values, {
      status: input.status ?? session.status,
    });
    await table.save(session);
    await this.audit.recordChanges(SD_AUDIT_SESSION, before, session);
    return this.get(id);
  }

  async addAttendee(
    id: string,
    input: AddAttendeeRequestDto
  ): Promise<SessionDetailResponseDto> {
    const session = await this.findEditable(id);
    if (session.status === GroupSessionStatus.CANCELLED) {
      throw AppException.conflict(M.SESSION_CANCELLED);
    }
    await this.access.ensureContact(input.contactId);
    const attendees = await this.attendeesOf(id);
    if (attendees.some(row => row.contactId === input.contactId)) {
      throw AppException.conflict(M.ALREADY_BOOKED);
    }
    if (attendees.length >= session.capacity) {
      throw AppException.conflict(M.SESSION_FULL);
    }
    if (input.creditId) {
      const credit = await this.findCredit(input.creditId);
      if (credit.contactId !== input.contactId) {
        throw AppException.badRequest(M.CREDIT_OTHER_CONTACT);
      }
      if (credit.used >= credit.total) {
        throw AppException.conflict(M.CREDIT_USED_UP);
      }
    }
    await this.store.of(GroupAttendee).create({
      sessionId: id,
      contactId: input.contactId,
      status: AttendanceStatus.BOOKED,
      creditId: input.creditId ?? null,
      isCreditUsed: false,
    });
    return this.get(id);
  }

  /** Present uses one session of the credit; any other status gives it back. */
  async setAttendance(
    id: string,
    attendeeId: string,
    status: AttendanceStatus
  ): Promise<SessionDetailResponseDto> {
    await this.findEditable(id);
    const row = await this.findAttendee(id, attendeeId);
    const shouldUse = status === AttendanceStatus.PRESENT;
    if (row.creditId && shouldUse !== row.isCreditUsed) {
      const credit = await this.findCredit(row.creditId);
      if (shouldUse && credit.used >= credit.total) {
        throw AppException.conflict(M.CREDIT_USED_UP);
      }
      credit.used += shouldUse ? 1 : -1;
      await this.store.of(ServiceCredit).save(credit);
      row.isCreditUsed = shouldUse;
    }
    row.status = status;
    await this.store.of(GroupAttendee).save(row);
    return this.get(id);
  }

  async removeAttendee(
    id: string,
    attendeeId: string
  ): Promise<SessionDetailResponseDto> {
    await this.findEditable(id);
    const row = await this.findAttendee(id, attendeeId);
    if (row.isCreditUsed && row.creditId) {
      const credit = await this.findCredit(row.creditId);
      credit.used -= 1;
      await this.store.of(ServiceCredit).save(credit);
    }
    await this.store.of(GroupAttendee).softDelete(row.id);
    return this.get(id);
  }

  async credits(contactId: string): Promise<CreditResponseDto[]> {
    await this.access.ensureContact(contactId);
    const rows = await this.store
      .of(ServiceCredit)
      .findAll({ contactId }, { createdAt: 'DESC' }, SD_LIST_MAX);
    return rows.map(toCredit);
  }

  async addCredit(input: SaveCreditRequestDto): Promise<CreditResponseDto> {
    await this.access.ensureContact(input.contactId);
    return toCredit(
      await this.store.of(ServiceCredit).create({
        contactId: input.contactId,
        title: input.title.trim(),
        total: input.total,
        used: 0,
        expiresAt: input.expiresAt ? new Date(input.expiresAt) : null,
      })
    );
  }

  private async find(id: string): Promise<GroupSession> {
    const row = await this.store.of(GroupSession).findById(id);
    if (!row) throw AppException.notFound(M.SESSION_NOT_FOUND);
    return row;
  }

  private async findEditable(id: string): Promise<GroupSession> {
    const row = await this.find(id);
    if (!this.access.canEdit(row.ownerUserId)) {
      throw AppException.forbidden(M.NOT_YOURS);
    }
    return row;
  }

  private async findAttendee(
    sessionId: string,
    attendeeId: string
  ): Promise<GroupAttendee> {
    const row = await this.store
      .of(GroupAttendee)
      .findOne({ id: attendeeId, sessionId });
    if (!row) throw AppException.notFound(M.ATTENDEE_NOT_FOUND);
    return row;
  }

  private async findCredit(id: string): Promise<ServiceCredit> {
    const row = await this.store.of(ServiceCredit).findById(id);
    if (!row) throw AppException.notFound(M.CREDIT_NOT_FOUND);
    return row;
  }

  private attendeesOf(sessionId: string): Promise<GroupAttendee[]> {
    return this.store
      .of(GroupAttendee)
      .findAll({ sessionId }, { createdAt: 'ASC' }, SD_GROUP_CAPACITY_MAX);
  }

  private async creditsById(
    ids: string[]
  ): Promise<Map<string, ServiceCredit>> {
    const rows = await Promise.all(
      [...new Set(ids)].map(id => this.store.of(ServiceCredit).findById(id))
    );
    return new Map(
      rows
        .filter((row): row is ServiceCredit => row !== null)
        .map(row => [row.id, row])
    );
  }

  private async toResponses(
    sessions: GroupSession[]
  ): Promise<SessionResponseDto[]> {
    const names = await this.access.userNames(
      sessions.map(row => row.ownerUserId)
    );
    return Promise.all(
      sessions.map(async row => {
        const attendees = await this.attendeesOf(row.id);
        return {
          id: row.id,
          title: row.title,
          startsAt: row.startsAt,
          endsAt: row.endsAt,
          capacity: row.capacity,
          booked: attendees.length,
          present: attendees.filter(
            item => item.status === AttendanceStatus.PRESENT
          ).length,
          ownerUserId: row.ownerUserId,
          ownerName: names.get(row.ownerUserId) ?? null,
          place: row.place,
          status: row.status,
        };
      })
    );
  }
}
