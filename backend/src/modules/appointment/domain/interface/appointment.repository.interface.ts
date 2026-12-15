import { Appointment } from '../entity';
import { AppointmentStatus } from '../enum';

export interface AppointmentRangeFilter {
  from: Date;
  to: Date;
  providerUserId?: string;
  contactId?: string;
  status?: AppointmentStatus;
}

export interface AppointmentRepositoryPort {
  findInRange(
    filter: AppointmentRangeFilter,
    limit: number
  ): Promise<Appointment[]>;
  /** Active appointments of a provider that overlap [from, to), except one id. */
  findOverlapping(
    providerUserId: string,
    from: Date,
    to: Date,
    exceptId: string | null
  ): Promise<Appointment[]>;
  /** Active appointments of these providers that overlap [from, to). */
  findBusy(
    providerUserIds: string[],
    from: Date,
    to: Date,
    limit: number
  ): Promise<Appointment[]>;
  findById(id: string): Promise<Appointment | null>;
  create(values: Partial<Appointment>): Promise<Appointment>;
  save(appointment: Appointment): Promise<Appointment>;
  softDelete(id: string): Promise<void>;
  moveContact(fromId: string, toId: string): Promise<void>;
}

export const APPOINTMENT_REPOSITORY_TOKEN = Symbol(
  'APPOINTMENT_REPOSITORY_TOKEN'
);

/** Worker only: crosses tenants on purpose and returns tenantId on each row. */
export interface AppointmentJobRepositoryPort {
  findDueReminders(now: Date, limit: number): Promise<Appointment[]>;
  markReminderSent(ids: string[], at: Date): Promise<void>;
}

export const APPOINTMENT_JOB_REPOSITORY_TOKEN = Symbol(
  'APPOINTMENT_JOB_REPOSITORY_TOKEN'
);
