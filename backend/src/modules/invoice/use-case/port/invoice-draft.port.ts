export interface DraftInvoiceLine {
  productId: string | null;
  description: string;
  quantity: number;
  /** Rials. */
  unitPrice: number;
}

export interface DraftInvoiceInput {
  contactId: string;
  notes: string | null;
  lines: DraftInvoiceLine[];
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
