import { ActivityDirection, ActivityType } from '../../domain/enum';

export interface SystemActivityInput {
  type: ActivityType;
  direction: ActivityDirection | null;
  subject: string | null;
  body: string | null;
  outcome: string | null;
  occurredAt: Date;
  durationMinutes: number | null;
  contactId: string | null;
  relatedType: string | null;
  relatedId: string | null;
  /** Whose entry it is; the call's operator, not always the signed-in user. */
  ownerUserId: string;
}

/** Other modules add history entries through this port (a call result, 06.01). */
export interface ActivityLogPort {
  /** Returns the new entry's id; the contact's last activity moves too. */
  log(input: SystemActivityInput): Promise<string>;
}

export const ACTIVITY_LOG_PORT = Symbol('ACTIVITY_LOG_PORT');
