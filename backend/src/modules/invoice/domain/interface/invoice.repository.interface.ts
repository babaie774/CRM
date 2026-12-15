import { Page, PageRequest } from '@modules/base/repository/domain/interface';

import {
  Installment,
  Invoice,
  InvoiceItem,
  Payment,
  PaymentAllocation,
} from '../entity';
import { InvoiceKind, InvoiceStatus } from '../enum';

export interface InvoiceListFilter {
  kind?: InvoiceKind;
  status?: InvoiceStatus;
  contactId?: string;
  number?: number;
  issuedFrom?: string;
  issuedTo?: string;
  isOverdue?: boolean;
  today: string;
}

export interface InvoiceSummary {
  outstandingAmount: number;
  overdueAmount: number;
  overdueCount: number;
  receivedThisMonthAmount: number;
  openQuoteCount: number;
  openQuoteAmount: number;
}

export interface AllocationInput {
  invoiceId: string;
  amount: number;
}

export interface InvoiceRepositoryPort {
  findPage(
    filter: InvoiceListFilter,
    page: PageRequest
  ): Promise<Page<Invoice>>;
  findById(id: string): Promise<Invoice | null>;
  findByIds(ids: string[]): Promise<Invoice[]>;
  findItems(invoiceId: string): Promise<InvoiceItem[]>;
  /** Saves the invoice with its lines; a new invoice takes the next number of its kind. */
  saveWithItems(
    invoice: Partial<Invoice>,
    items: Partial<InvoiceItem>[]
  ): Promise<Invoice>;
  save(invoice: Invoice): Promise<Invoice>;
  summarize(today: string, monthStart: Date): Promise<InvoiceSummary>;
  findForContact(contactId: string, limit: number): Promise<Invoice[]>;
  moveContact(fromId: string, toId: string): Promise<void>;
}

export const INVOICE_REPOSITORY_TOKEN = Symbol('INVOICE_REPOSITORY_TOKEN');

export interface PaymentRepositoryPort {
  findPage(
    contactId: string | undefined,
    page: PageRequest
  ): Promise<Page<Payment>>;
  findById(id: string): Promise<Payment | null>;
  findForContact(contactId: string, limit: number): Promise<Payment[]>;
  findAllocationsForInvoice(invoiceId: string): Promise<PaymentAllocation[]>;
  findByIds(ids: string[]): Promise<Payment[]>;
  /** Saves the payment, its allocations and the new paid totals of the invoices, atomically. */
  createWithAllocations(
    payment: Partial<Payment>,
    allocations: AllocationInput[]
  ): Promise<Payment>;
  /** Deletes the payment and takes its allocations off the invoices, atomically. */
  removeWithAllocations(paymentId: string): Promise<string[]>;
  moveContact(fromId: string, toId: string): Promise<void>;
}

export const PAYMENT_REPOSITORY_TOKEN = Symbol('PAYMENT_REPOSITORY_TOKEN');

export interface InstallmentRepositoryPort {
  findForInvoice(invoiceId: string): Promise<Installment[]>;
  replaceForInvoice(
    invoiceId: string,
    rows: Partial<Installment>[]
  ): Promise<Installment[]>;
  saveMany(rows: Installment[]): Promise<void>;
  /** Worker only: unpaid instalments due on or before the date, all tenants. */
  findDueForReminder(
    dueOnOrBefore: string,
    limit: number
  ): Promise<Installment[]>;
  markReminderSent(ids: string[], at: Date): Promise<void>;
}

export const INSTALLMENT_REPOSITORY_TOKEN = Symbol(
  'INSTALLMENT_REPOSITORY_TOKEN'
);
