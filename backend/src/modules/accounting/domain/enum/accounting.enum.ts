/** How the CRM talks to the accounting software (26.01). */
export enum AccountingProvider {
  /** A JSON-over-HTTPS adapter (the accounting software's API or a bridge in front of it). */
  HTTP_JSON = 'http_json',
  /** No API: documents leave as CSV, settlements come back as CSV (26.09). */
  FILE = 'file',
}

/**
 * Ready-made setup for a common Iranian accounting package (26.11): the file
 * layout of the export and the starting account codes.
 */
export enum AccountingPreset {
  GENERIC = 'generic',
  SEPIDAR = 'sepidar',
  HAMKARAN = 'hamkaran',
  MAHAK = 'mahak',
}

/** The ledger accounts a voucher layout posts to, besides revenue (26.11). */
export enum AccountingLedgerKey {
  RECEIVABLE = 'receivable',
  TAX = 'tax',
  DISCOUNT = 'discount',
  /** Where received money lands, for receipts. */
  BANK = 'bank',
}

/** The currency the accounting software keeps books in; the CRM keeps Rials. */
export enum AccountingCurrency {
  IRR = 'IRR',
  IRT = 'IRT',
}

export enum AccountingRounding {
  HALF_UP = 'half_up',
  DOWN = 'down',
  UP = 'up',
}

/** Which system is the master of a kind of data (26.05). */
export enum AccountingOwner {
  CRM = 'crm',
  ACCOUNTING = 'accounting',
}

/** What a CRM value is mapped to in the accounting software (26.02). */
export enum AccountingMappingKind {
  COUNTERPARTY = 'counterparty',
  PRODUCT = 'product',
  REVENUE_ACCOUNT = 'revenue_account',
  COST_CENTER = 'cost_center',
  TAX_CODE = 'tax_code',
  /** Receivable, tax and discount accounts, keyed by AccountingLedgerKey. */
  LEDGER_ACCOUNT = 'ledger_account',
}

export enum AccountingDocumentType {
  INVOICE = 'invoice',
  /** Return from sale for a cancelled invoice that was already sent (26.03). */
  CREDIT_NOTE = 'credit_note',
  RECEIPT = 'receipt',
  SETTLEMENT = 'settlement',
}

export enum AccountingDirection {
  OUTBOUND = 'outbound',
  INBOUND = 'inbound',
}

export enum AccountingSyncStatus {
  PENDING = 'pending',
  SENT = 'sent',
  /** File connection: waits for the next CSV export. */
  AWAITING_EXPORT = 'awaiting_export',
  EXPORTED = 'exported',
  FAILED = 'failed',
  /** Inbound settlement recorded as a payment. */
  APPLIED = 'applied',
  /** Inbound settlement whose invoice was not found; waits for a manual match. */
  UNMATCHED = 'unmatched',
  /** Nothing to send any more, e.g. an invoice cancelled before it was sent. */
  IGNORED = 'ignored',
}
