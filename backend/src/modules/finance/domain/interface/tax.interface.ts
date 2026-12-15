import { TaxSubject } from '../enum';

/** What the tax payload needs from an invoice line; amounts are rials. */
export interface TaxInvoiceLine {
  description: string;
  quantity: number;
  unitPrice: number;
  discountAmount: number;
  taxRate: number;
  taxAmount: number;
  lineTotal: number;
}

export interface TaxInvoiceSource {
  number: number;
  issuedAt: Date;
  total: number;
  paidTotal: number;
  lines: TaxInvoiceLine[];
}

export interface TaxSeller {
  economicCode: string;
  serviceId: string;
}

export interface TaxBuyer {
  isOrganization: boolean;
  nationalId: string | null;
}

export interface TaxPayloadInput {
  taxId: string;
  subject: TaxSubject;
  /** The original tax id, for a cancellation. */
  referenceTaxId: string | null;
  invoice: TaxInvoiceSource;
  seller: TaxSeller;
  buyer: TaxBuyer;
}

/** The tax system's invoice: header, body lines and payments (field names as published). */
export interface TaxPayload {
  header: Record<string, string | number | null>;
  body: Record<string, string | number>[];
  payments: Record<string, string | number>[];
}

export interface TaxBridgeEndpoint {
  baseUrl: string;
  token: string | null;
}

export interface TaxSendResult {
  referenceNumber: string;
}

export interface TaxInquiryResult {
  /** accepted, rejected or pending. */
  status: 'accepted' | 'rejected' | 'pending';
  errors: string | null;
}

/** The bridge (trusted provider or own signer) that talks to the tax system. */
export interface TaxGatewayPort {
  send(
    endpoint: TaxBridgeEndpoint,
    taxId: string,
    payload: TaxPayload
  ): Promise<TaxSendResult>;
  inquire(
    endpoint: TaxBridgeEndpoint,
    referenceNumber: string
  ): Promise<TaxInquiryResult>;
}

export const TAX_GATEWAY_PORT = Symbol('TAX_GATEWAY_PORT');
