/** Life of a ticket in the queue (20.02). */
export enum TicketStatus {
  OPEN = 'open',
  IN_PROGRESS = 'in_progress',
  WAITING_CUSTOMER = 'waiting_customer',
  RESOLVED = 'resolved',
  CLOSED = 'closed',
}

export enum TicketPriority {
  LOW = 'low',
  NORMAL = 'normal',
  HIGH = 'high',
  URGENT = 'urgent',
}

/** Where the request came in (20.01). */
export enum TicketChannel {
  PHONE = 'phone',
  SMS = 'sms',
  EMAIL = 'email',
  IN_PERSON = 'in_person',
  PORTAL = 'portal',
  OTHER = 'other',
}

/** Ready-made views of the ticket queue (20.02, 20.04). */
export enum TicketView {
  ACTIVE = 'active',
  MINE = 'mine',
  UNASSIGNED = 'unassigned',
  BREACHED = 'breached',
  RESOLVED = 'resolved',
  ALL = 'all',
}
