/** Where a service job stands (25.16, 25.17). */
export enum ServiceJobStatus {
  OPEN = 'open',
  /** All steps done; waiting for the customer to confirm. */
  DONE = 'done',
  CONFIRMED = 'confirmed',
  /** The customer said the service was not received as agreed. */
  DISPUTED = 'disputed',
  CANCELLED = 'cancelled',
}

export enum GroupSessionStatus {
  SCHEDULED = 'scheduled',
  HELD = 'held',
  CANCELLED = 'cancelled',
}

export enum AttendanceStatus {
  BOOKED = 'booked',
  PRESENT = 'present',
  ABSENT = 'absent',
  EXCUSED = 'excused',
}

export enum DocumentItemKind {
  FILE = 'file',
  TEXT = 'text',
}

export enum DocumentItemStatus {
  MISSING = 'missing',
  SUBMITTED = 'submitted',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected',
}

export enum DocumentRequestStatus {
  OPEN = 'open',
  /** Every required item is sent and waits for review. */
  IN_REVIEW = 'in_review',
  COMPLETE = 'complete',
}

/** Who wrote a message under a record (25.25). */
export enum ThreadAuthor {
  STAFF = 'staff',
  CUSTOMER = 'customer',
}
