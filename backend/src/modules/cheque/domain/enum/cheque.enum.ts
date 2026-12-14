/** A cheque the business got from a customer, or one it wrote (18.19). */
export enum ChequeDirection {
  RECEIVED = 'received',
  PAID = 'paid',
}

/**
 * Where a cheque is. A received cheque may be deposited, cashed, bounce,
 * be spent (endorsed to someone else) or go back to its writer; a paid one
 * may clear, bounce or be cancelled.
 */
export enum ChequeStatus {
  PENDING = 'pending',
  DEPOSITED = 'deposited',
  CLEARED = 'cleared',
  BOUNCED = 'bounced',
  SPENT = 'spent',
  RETURNED = 'returned',
  CANCELLED = 'cancelled',
}
