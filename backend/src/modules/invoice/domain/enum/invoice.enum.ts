export enum InvoiceKind {
  QUOTE = 'quote',
  INVOICE = 'invoice',
}

export enum InvoiceStatus {
  DRAFT = 'draft',
  /** Quote: sent to the customer. */
  SENT = 'sent',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected',
  EXPIRED = 'expired',
  /** Quote turned into an invoice (18.03). */
  CONVERTED = 'converted',
  /** Quote replaced by a newer version (18.02). */
  REVISED = 'revised',
  /** Invoice: final, waiting for payment. */
  ISSUED = 'issued',
  PARTIALLY_PAID = 'partially_paid',
  PAID = 'paid',
  CANCELLED = 'cancelled',
}

export enum PaymentDirection {
  RECEIPT = 'receipt',
  REFUND = 'refund',
}

export enum PaymentMethod {
  CASH = 'cash',
  CARD = 'card',
  TRANSFER = 'transfer',
  CHEQUE = 'cheque',
  ONLINE = 'online',
}
