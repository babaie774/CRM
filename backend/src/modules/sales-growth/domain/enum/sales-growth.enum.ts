export enum DiscountKind {
  PERCENT = 'percent',
  AMOUNT = 'amount',
}

export enum DiscountStatus {
  ACTIVE = 'active',
  /** An agent's code above the approval limit waits for a manager (10.06). */
  PENDING = 'pending',
  REJECTED = 'rejected',
  ARCHIVED = 'archived',
}

export enum CommissionRole {
  OWNER = 'owner',
  ASSIST = 'assist',
  REFERRER = 'referrer',
}

export enum CommissionStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  PAID = 'paid',
  CANCELLED = 'cancelled',
}

export enum LoyaltyReason {
  PAYMENT = 'payment',
  REFUND = 'refund',
  MANUAL = 'manual',
}

/** Where an upsell offer stands (25.07). */
export enum UpsellOfferStatus {
  OPEN = 'open',
  ACCEPTED = 'accepted',
  DECLINED = 'declined',
}
