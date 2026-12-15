export interface DraftInvoiceLine {
  productId: string | null;
  description: string;
  quantity: number;
  /** Rials. */
  unitPrice: number;
  /** Rials for the whole line; 0 when left out. */
  discountAmount?: number;
  /** Percent; the product's rate when left out. */
  taxRate?: number;
}

export interface DraftInvoiceInput {
  contactId: string;
  notes: string | null;
  lines: DraftInvoiceLine[];
  /** Who receives the service when someone else pays (18.13). */
  serviceContactId?: string | null;
  dueDate?: string | null;
  /** Issue it at once instead of leaving a draft (recurring contracts, 18.17). */
  isIssued?: boolean;
}

export interface DraftInvoiceResult {
  id: string;
  number: number;
}

/** Other modules (orders, 09.09) ask for a draft invoice through this port. */
export interface InvoiceDraftPort {
  createDraftInvoice(input: DraftInvoiceInput): Promise<DraftInvoiceResult>;
}

export const INVOICE_DRAFT_PORT = Symbol('INVOICE_DRAFT_PORT');
