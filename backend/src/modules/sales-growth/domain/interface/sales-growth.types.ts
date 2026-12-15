export interface LoyaltyTier {
  name: string;
  minPoints: number;
}

/** What this module reads of a deal, with read-only SQL. */
export interface DealFacts {
  id: string;
  title: string;
  value: number;
  status: string;
  ownerUserId: string;
}

/** What this module reads of a payment. */
export interface PaymentFacts {
  id: string;
  contactId: string;
  amount: number;
  direction: string;
}

export interface LoyaltyBalance {
  contactId: string;
  points: number;
}

/** An invoice a payment fully paid, with its products (25.07). */
export interface PaidInvoiceFacts {
  invoiceId: string;
  contactId: string;
  ownerUserId: string;
  productIds: string[];
}
