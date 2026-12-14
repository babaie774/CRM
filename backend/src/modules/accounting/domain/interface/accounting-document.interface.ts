import { AccountingCurrency, AccountingDocumentType } from '../enum';

/** Amounts are in the connection's currency, already rounded (26.10). */
export interface AccountingDocumentLine {
  description: string;
  productCode: string | null;
  unit: string | null;
  quantity: number;
  unitPrice: number;
  discount: number;
  taxRate: number;
  taxCode: string | null;
  taxAmount: number;
  total: number;
}

export interface AccountingCounterparty {
  code: string | null;
  crmId: string;
  name: string | null;
  phone: string | null;
}

/** What one document looks like on the wire and in the CSV export. */
export interface AccountingDocument {
  type: AccountingDocumentType;
  idempotencyKey: string;
  /** The invoice number in the CRM. */
  crmNumber: string;
  /** The accounting software's number of the document this one corrects. */
  reference: string | null;
  issueDate: string;
  dueDate: string | null;
  currency: AccountingCurrency;
  counterparty: AccountingCounterparty;
  revenueAccount: string | null;
  costCenter: string | null;
  lines: AccountingDocumentLine[];
  subtotal: number;
  discountTotal: number;
  taxTotal: number;
  total: number;
  /** total minus the sum of rounded line totals, so nothing is lost in rounding. */
  roundingDifference: number;
  note: string | null;
}

export interface AccountingSendResult {
  externalRef: string | null;
  /** The accounting software's code for a new counterparty, when it made one. */
  counterpartyCode: string | null;
  /** File connection: the document waits for a CSV export. */
  isDeferred: boolean;
}

/** A payment the accounting software recorded (26.04). Amount in its currency. */
export interface ExternalSettlement {
  reference: string;
  invoiceRef: string | null;
  invoiceNumber: number | null;
  amount: number;
  paidAt: Date;
}

/** An invoice's open balance in the accounting software (26.08). */
export interface ExternalBalance {
  invoiceRef: string | null;
  invoiceNumber: number | null;
  balance: number;
}

export interface AccountingEndpoint {
  baseUrl: string | null;
  apiToken: string | null;
}
