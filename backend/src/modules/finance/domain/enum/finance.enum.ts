export enum PayLinkStatus {
  OPEN = 'open',
  PAID = 'paid',
  CANCELLED = 'cancelled',
}

export enum ContractPeriod {
  MONTHLY = 'monthly',
  QUARTERLY = 'quarterly',
  YEARLY = 'yearly',
}

export enum ContractStatus {
  ACTIVE = 'active',
  PAUSED = 'paused',
  CANCELLED = 'cancelled',
  /** Its end date passed. */
  ENDED = 'ended',
}

export enum TaxSubmissionStatus {
  /** Sent, the tax system has not answered yet. */
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected',
  /** The bridge could not be reached or refused the request. */
  FAILED = 'failed',
}

/** The tax system's invoice subject (ins): original or cancellation. */
export enum TaxSubject {
  ORIGINAL = 'original',
  CANCELLATION = 'cancellation',
}
