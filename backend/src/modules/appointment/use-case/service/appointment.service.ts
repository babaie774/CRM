import { AuditService } from '@modules/base/audit/use-case/service';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  CONTACT_MERGED_EVENT,
  ContactMergedEvent,
} from '@modules/contact/domain/event';
import {
  CONTACT_REFERENCE_PORT,
  ContactReferencePort,
} from '@modules/contact/use-case/port';
import {
  USER_DIRECTORY_PORT,
  UserDirectoryPort,
} from '@modules/identity/use-case/port';
import {
  NOTIFIER_PORT,
  NotifierPort,
} from '@modules/notification/use-case/port';

import { Inject, Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';

import {
  APPOINTMENT_ACTIVE_STATUSES,
  APPOINTMENT_AUDIT_ENTITY,
  APPOINTMENT_MAX_MINUTES,
  APPOINTMENT_MESSAGES,
  APPOINTMENT_RANGE_MAX_ROWS,
} from '../../domain/constant';
import { Appointment } from '../../domain/entity';
import { AppointmentStatus } from '../../domain/enum';
import {
  APPOINTMENT_REPOSITORY_TOKEN,
  AppointmentRepositoryPort,
} from '../../domain/interface';
import {
  computeRemindAt,
  durationMinutes,
  isAttendanceStatus,
} from '../../domain/util';
import {
  AppointmentRangeQueryRequestDto,
  AppointmentResponseDto,
  SaveAppointmentRequestDto,
} from '../dto';

const APPOINTMENT_LINK_PREFIX = '/appointments?id=';
const MAX_RANGE_DAYS = 62;
const MS_IN_DAY = 86_400_000;

/** General booking with overlap check and attendance (17.05, 17.06, 24.10). */
@Injectable()
export class AppointmentService {
  constructor(
    @Inject(APPOINTMENT_REPOSITORY_TOKEN)
    private readonly appointments: AppointmentRepositoryPort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort,
    @Inject(CONTACT_REFERENCE_PORT)
    private readonly contacts: ContactReferencePort,
    @Inject(NOTIFIER_PORT) private readonly notifier: NotifierPort,
    private readonly context: RequestContextService,
    private readonly audit: AuditService
  ) {}

  async findInRange(
    query: AppointmentRangeQueryRequestDto
  ): Promise<AppointmentResponseDto[]> {
    const from = new Date(query.from);
    const to = new Date(query.to);
    if (
      to <= from ||
      to.getTime() - from.getTime() > MAX_RANGE_DAYS * MS_IN_DAY
    ) {
      throw AppException.badRequest(APPOINTMENT_MESSAGES.RANGE_INVALID);
    }
    const rows = await this.appointments.findInRange(
      { ...query, from, to },
      APPOINTMENT_RANGE_MAX_ROWS
    );
    return this.toResponses(rows);
  }

  findBusy(
    providerUserIds: string[],
    from: Date,
    to: Date
  ): Promise<Appointment[]> {
    return this.appointments.findBusy(
      providerUserIds,
      from,
      to,
      APPOINTMENT_RANGE_MAX_ROWS
    );
  }

  async getOne(id: string): Promise<AppointmentResponseDto> {
    const [response] = await this.toResponses([await this.getById(id)]);
    return response;
  }

  async create(
    input: SaveAppointmentRequestDto
  ): Promise<AppointmentResponseDto> {
    const values = await this.prepare(input, null);
    const appointment = await this.appointments.create({
      ...values,
      createdByUserId: this.context.getUserId(),
    });
    await this.notifyProvider(appointment);
    return this.getOne(appointment.id);
  }

  /** Reschedule or edit; a new time or lead time re-arms the SMS reminder. */
  async update(
    id: string,
    input: SaveAppointmentRequestDto
  ): Promise<AppointmentResponseDto> {
    const appointment = await this.getActive(id);
    const before = { ...appointment };
    const values = await this.prepare(input, id);
    const isRemindMoved =
      values.remindAt?.getTime() !== appointment.remindAt?.getTime();
    Object.assign(appointment, values);
    if (isRemindMoved) appointment.reminderSentAt = null;
    const saved = await this.appointments.save(appointment);
    await this.audit.recordChanges(APPOINTMENT_AUDIT_ENTITY, before, saved);
    if (before.providerUserId !== saved.providerUserId)
      await this.notifyProvider(saved);
    return this.getOne(id);
  }

  /** Confirm, cancel, or record attended / no-show once it has started (17.06). */
  async changeStatus(
    id: string,
    status: AppointmentStatus
  ): Promise<AppointmentResponseDto> {
    const appointment = await this.getById(id);
    const before = { ...appointment };
    const isActive = APPOINTMENT_ACTIVE_STATUSES.includes(appointment.status);
    const isFixingAttendance =
      isAttendanceStatus(appointment.status) && isAttendanceStatus(status);
    if (!isActive && !isFixingAttendance) {
      throw AppException.badRequest(APPOINTMENT_MESSAGES.CLOSED);
    }
    if (isAttendanceStatus(status)) {
      if (appointment.startsAt > new Date()) {
        throw AppException.badRequest(
          APPOINTMENT_MESSAGES.ATTENDANCE_TOO_EARLY
        );
      }
      appointment.attendanceMarkedAt = new Date();
    }
    appointment.status = status;
    const saved = await this.appointments.save(appointment);
    await this.audit.recordChanges(APPOINTMENT_AUDIT_ENTITY, before, saved);
    if (status === AppointmentStatus.ATTENDED && saved.contactId)
      await this.contacts.touchActivity(saved.contactId, new Date());
    return this.getOne(id);
  }

  async remove(id: string): Promise<void> {
    await this.getById(id);
    await this.appointments.softDelete(id);
  }

  @OnEvent(CONTACT_MERGED_EVENT, { async: true, promisify: true })
  async onContactMerged(event: ContactMergedEvent): Promise<void> {
    await this.appointments.moveContact(event.sourceId, event.targetId);
  }

  private async getById(id: string): Promise<Appointment> {
    const appointment = await this.appointments.findById(id);
    if (!appointment)
      throw AppException.notFound(APPOINTMENT_MESSAGES.NOT_FOUND);
    return appointment;
  }

  private async getActive(id: string): Promise<Appointment> {
    const appointment = await this.getById(id);
    if (!APPOINTMENT_ACTIVE_STATUSES.includes(appointment.status)) {
      throw AppException.badRequest(APPOINTMENT_MESSAGES.CLOSED);
    }
    return appointment;
  }

  private async prepare(
    input: SaveAppointmentRequestDto,
    currentId: string | null
  ): Promise<Partial<Appointment>> {
    const startsAt = new Date(input.startsAt);
    const endsAt = new Date(input.endsAt);
    if (endsAt <= startsAt) {
      throw AppException.badRequest(APPOINTMENT_MESSAGES.END_BEFORE_START);
    }
    if (durationMinutes(startsAt, endsAt) > APPOINTMENT_MAX_MINUTES) {
      throw AppException.badRequest(APPOINTMENT_MESSAGES.TOO_LONG);
    }
    const providerUserId = input.providerUserId ?? this.context.getUserId();
    if (!(await this.users.isActiveMember(providerUserId))) {
      throw AppException.badRequest(APPOINTMENT_MESSAGES.PROVIDER_INVALID);
    }
    if (input.contactId && !(await this.contacts.exists(input.contactId))) {
      throw AppException.notFound(APPOINTMENT_MESSAGES.CONTACT_NOT_FOUND);
    }
    const overlapping = await this.appointments.findOverlapping(
      providerUserId,
      startsAt,
      endsAt,
      currentId
    );
    if (overlapping.length) {
      throw AppException.conflict(APPOINTMENT_MESSAGES.OVERLAP);
    }
    const reminderMinutes = input.reminderMinutes ?? null;
    return {
      title: input.title.trim(),
      startsAt,
      endsAt,
      providerUserId,
      contactId: input.contactId ?? null,
      location: input.location ?? null,
      note: input.note ?? null,
      reminderMinutes,
      remindAt: computeRemindAt(startsAt, reminderMinutes),
    };
  }

  private async notifyProvider(appointment: Appointment): Promise<void> {
    if (appointment.providerUserId === this.context.getUserId()) return;
    await this.notifier.notify({
      userIds: [appointment.providerUserId],
      title: APPOINTMENT_MESSAGES.BOOKED_TITLE,
      body: appointment.title,
      link: `${APPOINTMENT_LINK_PREFIX}${appointment.id}`,
    });
  }

  private async toResponses(
    appointments: Appointment[]
  ): Promise<AppointmentResponseDto[]> {
    const [users, contacts] = await Promise.all([
      this.users.findNames(appointments.map(row => row.providerUserId)),
      this.contacts.findNames(appointments.map(row => row.contactId ?? '')),
    ]);
    return appointments.map(row =>
      AppointmentResponseDto.fromEntity(row, {
        providerName: users.get(row.providerUserId) ?? null,
        contactName: row.contactId
          ? (contacts.get(row.contactId) ?? null)
          : null,
      })
    );
  }
}
