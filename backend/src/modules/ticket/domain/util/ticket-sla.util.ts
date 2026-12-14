import {
  TICKET_ACTIVE_STATUSES,
  TICKET_DEFAULT_RESOLVE_HOURS,
  TICKET_DEFAULT_RESPONSE_HOURS,
  TICKET_PRIORITY_SLA_FACTOR,
  TICKET_TRANSITIONS,
} from '../constant';
import { TicketPriority, TicketStatus } from '../enum';

const MS_IN_HOUR = 3_600_000;

export interface SlaHours {
  responseHours: number;
  resolveHours: number;
}

export interface SlaDueTimes {
  firstResponseDueAt: Date;
  resolveDueAt: Date;
}

/** Due times from the category's hours, scaled by priority (20.04). */
export const computeSlaDueTimes = (
  openedAt: Date,
  priority: TicketPriority,
  hours: SlaHours | null
): SlaDueTimes => {
  const factor = TICKET_PRIORITY_SLA_FACTOR[priority];
  const response =
    (hours?.responseHours ?? TICKET_DEFAULT_RESPONSE_HOURS) * factor;
  const resolve =
    (hours?.resolveHours ?? TICKET_DEFAULT_RESOLVE_HOURS) * factor;
  return {
    firstResponseDueAt: new Date(openedAt.getTime() + response * MS_IN_HOUR),
    resolveDueAt: new Date(openedAt.getTime() + resolve * MS_IN_HOUR),
  };
};

export const canMoveTicket = (from: TicketStatus, to: TicketStatus): boolean =>
  TICKET_TRANSITIONS[from].includes(to);

export const isTicketActive = (status: TicketStatus): boolean =>
  TICKET_ACTIVE_STATUSES.includes(status);

export interface SlaState {
  status: TicketStatus;
  firstResponseDueAt: Date;
  resolveDueAt: Date;
  firstRespondedAt: Date | null;
}

/** True when a running SLA clock has passed a due time. */
export const isSlaBreached = (ticket: SlaState, now: Date): boolean => {
  if (!isTicketActive(ticket.status)) return false;
  const isResponseLate =
    !ticket.firstRespondedAt && ticket.firstResponseDueAt < now;
  return isResponseLate || ticket.resolveDueAt < now;
};
