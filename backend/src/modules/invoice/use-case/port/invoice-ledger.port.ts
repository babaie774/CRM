/** Amounts are Rials, as stored. */
export interface LedgerInvoiceLine {
  productId: string | null;
  description: string;
  unit: string | null;
  quantity: number;
  unitPrice: number;
  discountAmount: number;
  taxRate: number;
  taxAmount: number;
  lineTotal: number;
}

export interface LedgerInvoice {
  id: string;
  number: number;
  status: string;
  contactId: string;
  issueDate: string;
  dueDate: string | null;
  subtotal: number;
  discountTotal: number;
  taxTotal: number;
  total: number;
  paidTotal: number;
  cancelReason: string | null;
  lines: LedgerInvoiceLine[];
}

export interface LedgerPayment {
  id: string;
  contactId: string;
  direction: string;
  amount: number;
  method: string;
  paidAt: Date;
  reference: string | null;
}

export interface LedgerSettlementInput {
  invoiceId: string;
  amount: number;
  paidAt: Date;
  reference: string;
  /** Paid through the business's online gateway (18.16); a transfer otherwise. */
  isOnline?: boolean;
}

export interface LedgerInstallment {
  id: string;
  dueDate: string;
  amount: number;
  paidAmount: number;
}

/**
 * What the accounting connection (section 26) may read and write in
 * invoicing: issued invoices and receipts out, settlements in.
 */
export interface InvoiceLedgerPort {
  /** Invoices only (not quotes); null when missing or of another tenant. */
  findInvoice(id: string): Promise<LedgerInvoice | null>;
  findInvoiceByNumber(number: number): Promise<LedgerInvoice | null>;
  findInvoices(ids: string[]): Promise<LedgerInvoice[]>;
  findPayment(id: string): Promise<LedgerPayment | null>;
  /** The invoice's installments by due date (18.09). */
  findInstallments(invoiceId: string): Promise<LedgerInstallment[]>;
  /** Records a receipt allocated to the invoice; returns the payment id. */
  recordSettlement(input: LedgerSettlementInput): Promise<string>;
}

export const INVOICE_LEDGER_PORT = Symbol('INVOICE_LEDGER_PORT');
