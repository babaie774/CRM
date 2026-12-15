export enum SupportThreadStatus {
  /** Waiting for the vendor. */
  OPEN = 'open',
  /** The vendor answered last. */
  ANSWERED = 'answered',
  CLOSED = 'closed',
}

export enum SupportSide {
  CUSTOMER = 'customer',
  VENDOR = 'vendor',
}
