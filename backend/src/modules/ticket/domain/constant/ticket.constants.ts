import { TicketPriority, TicketStatus } from '../enum';

export const TICKET_SUBJECT_MAX_LENGTH = 200;
export const TICKET_TEXT_MAX_LENGTH = 8000;
export const TICKET_CATEGORY_NAME_MAX_LENGTH = 80;
export const TICKET_REASON_MAX_LENGTH = 300;
export const TICKET_AUDIT_ENTITY = 'ticket';
export const TICKET_LINK_PREFIX = '/tickets/';
export const TICKET_JOB_BATCH_SIZE = 200;
export const TICKET_SATISFACTION_MIN = 1;
export const TICKET_SATISFACTION_MAX = 5;

/** SLA when the ticket has no category: first answer and resolution (20.04). */
export const TICKET_DEFAULT_RESPONSE_HOURS = 4;
export const TICKET_DEFAULT_RESOLVE_HOURS = 48;
export const TICKET_SLA_HOURS_MAX = 24 * 60;

/** The category's SLA is scaled by priority: urgent is 4x faster, low 2x slower. */
export const TICKET_PRIORITY_SLA_FACTOR: Record<TicketPriority, number> = {
  [TicketPriority.URGENT]: 0.25,
  [TicketPriority.HIGH]: 0.5,
  [TicketPriority.NORMAL]: 1,
  [TicketPriority.LOW]: 2,
};

/** Statuses the support team still works on; the SLA clock runs only here. */
export const TICKET_ACTIVE_STATUSES: TicketStatus[] = [
  TicketStatus.OPEN,
  TicketStatus.IN_PROGRESS,
  TicketStatus.WAITING_CUSTOMER,
];

/** Allowed moves; resolved can be reopened, closed is final (20.02). */
export const TICKET_TRANSITIONS: Record<TicketStatus, TicketStatus[]> = {
  [TicketStatus.OPEN]: [
    TicketStatus.IN_PROGRESS,
    TicketStatus.WAITING_CUSTOMER,
    TicketStatus.RESOLVED,
    TicketStatus.CLOSED,
  ],
  [TicketStatus.IN_PROGRESS]: [
    TicketStatus.WAITING_CUSTOMER,
    TicketStatus.RESOLVED,
    TicketStatus.CLOSED,
  ],
  [TicketStatus.WAITING_CUSTOMER]: [
    TicketStatus.IN_PROGRESS,
    TicketStatus.RESOLVED,
    TicketStatus.CLOSED,
  ],
  [TicketStatus.RESOLVED]: [TicketStatus.IN_PROGRESS, TicketStatus.CLOSED],
  [TicketStatus.CLOSED]: [],
};
