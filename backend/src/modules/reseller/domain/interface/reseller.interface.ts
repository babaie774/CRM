import {
  Page,
  PageRequest,
  TenantStorePort,
} from '@modules/base/repository/domain/interface';

export type ResellerStorePort = TenantStorePort;
export const RESELLER_STORE_PORT = Symbol('RESELLER_STORE_PORT');

export interface CustomerPaid {
  contactId: string;
  amount: number;
}

export interface CustomerInvoice {
  id: string;
  number: number;
  contactId: string;
  issueDate: string;
  status: string;
  total: number;
  paidTotal: number;
}

/** Read-only SQL over the invoices and payments of a reseller's customers. */
export interface ResellerReaderPort {
  /** Money paid by each customer in the range; no range means all time. */
  paidBy(
    contactIds: string[],
    range?: { from: Date; to: Date }
  ): Promise<CustomerPaid[]>;
  /** Issued invoices of these customers, newest first. */
  invoicesOf(
    contactIds: string[],
    page: PageRequest
  ): Promise<Page<CustomerInvoice>>;
}
export const RESELLER_READER_PORT = Symbol('RESELLER_READER_PORT');
