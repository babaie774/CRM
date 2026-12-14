export enum ClinicRole {
  DOCTOR = 'doctor',
  NURSE = 'nurse',
  RECEPTION = 'reception',
  CASHIER = 'cashier',
}

/** Where a visit is in the day: reception to checkout (28.05). */
export enum VisitStatus {
  WAITING = 'waiting',
  IN_VISIT = 'in_visit',
  CHECKOUT = 'checkout',
  CLOSED = 'closed',
  CANCELLED = 'cancelled',
}

export enum VisitSource {
  WALK_IN = 'walk_in',
  BOOKING = 'booking',
  REFERRAL = 'referral',
}

export enum FormFieldType {
  TEXT = 'text',
  NUMBER = 'number',
  CHOICE = 'choice',
  CHECK = 'check',
}

export enum ConsentLevel {
  GENERAL = 'general',
  CLINICAL = 'clinical',
}

export enum ReferralStatus {
  OPEN = 'open',
  ACCEPTED = 'accepted',
  CANCELLED = 'cancelled',
}

export enum DepositStatus {
  NONE = 'none',
  PAID = 'paid',
  APPLIED = 'applied',
  REFUNDED = 'refunded',
  FORFEITED = 'forfeited',
}

export enum BookingStatus {
  BOOKED = 'booked',
  CHECKED_IN = 'checked_in',
  CANCELLED = 'cancelled',
  LATE_CANCELLED = 'late_cancelled',
  NO_SHOW = 'no_show',
}

export enum WaitlistStatus {
  WAITING = 'waiting',
  OFFERED = 'offered',
  BOOKED = 'booked',
  REMOVED = 'removed',
}

/** Signed by the kind: charge and refund_in add, spend and refund_out take. */
export enum WalletEntryKind {
  CHARGE = 'charge',
  DEPOSIT = 'deposit',
  SPEND = 'spend',
  REFUND = 'refund',
  PENALTY = 'penalty',
  ADJUST = 'adjust',
}
