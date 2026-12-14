import { ACCOUNTING_DEFAULT_KEY } from '../constant';
import {
  AccountingCurrency,
  AccountingDocumentType,
  AccountingMappingKind,
  AccountingRounding,
} from '../enum';
import { AccountingDocument } from '../interface';

import { fromRials } from './accounting-money.util';

/** The invoice as read from invoicing; amounts in Rials. */
export interface DocumentSourceInvoice {
  id: string;
  number: number;
  contactId: string;
  issueDate: string;
  dueDate: string | null;
  subtotal: number;
  discountTotal: number;
  taxTotal: number;
  total: number;
  cancelReason: string | null;
  lines: {
    productId: string | null;
    description: string;
    unit: string | null;
    quantity: number;
    unitPrice: number;
    discountAmount: number;
    taxRate: number;
    taxAmount: number;
    lineTotal: number;
  }[];
}

const DATE_LENGTH = 10;

export type MappingLookup = (
  kind: AccountingMappingKind,
  localKey: string
) => string | null;

export interface DocumentSettings {
  currency: AccountingCurrency;
  rounding: AccountingRounding;
}

export interface InvoiceDocumentInput {
  type: AccountingDocumentType.INVOICE | AccountingDocumentType.CREDIT_NOTE;
  idempotencyKey: string;
  invoice: DocumentSourceInvoice;
  contact: { name: string; phone: string | null } | null;
  reference: string | null;
  mappings: MappingLookup;
  settings: DocumentSettings;
}

/**
 * An invoice, or its return from sale, as the accounting software gets it:
 * every amount converted and rounded on its own, codes from the mappings,
 * and the rounding left over stated, never hidden (26.02, 26.03, 26.10).
 */
export const buildInvoiceDocument = (
  input: InvoiceDocumentInput
): AccountingDocument => {
  const { invoice, mappings, settings } = input;
  const money = (rials: number): number =>
    fromRials(rials, settings.currency, settings.rounding);
  const lines = invoice.lines.map(line => ({
    description: line.description,
    productCode: line.productId
      ? mappings(AccountingMappingKind.PRODUCT, line.productId)
      : null,
    unit: line.unit,
    quantity: line.quantity,
    unitPrice: money(line.unitPrice),
    discount: money(line.discountAmount),
    taxRate: line.taxRate,
    taxCode: mappings(AccountingMappingKind.TAX_CODE, String(line.taxRate)),
    taxAmount: money(line.taxAmount),
    total: money(line.lineTotal),
  }));
  const total = money(invoice.total);
  const lineSum = lines.reduce((sum, line) => sum + line.total, 0);
  return {
    type: input.type,
    idempotencyKey: input.idempotencyKey,
    crmNumber: String(invoice.number),
    reference: input.reference,
    issueDate: invoice.issueDate,
    dueDate: invoice.dueDate,
    currency: settings.currency,
    counterparty: {
      code: mappings(AccountingMappingKind.COUNTERPARTY, invoice.contactId),
      crmId: invoice.contactId,
      name: input.contact?.name ?? null,
      phone: input.contact?.phone ?? null,
    },
    revenueAccount: mappings(
      AccountingMappingKind.REVENUE_ACCOUNT,
      ACCOUNTING_DEFAULT_KEY
    ),
    costCenter: mappings(
      AccountingMappingKind.COST_CENTER,
      ACCOUNTING_DEFAULT_KEY
    ),
    lines,
    subtotal: money(invoice.subtotal),
    discountTotal: money(invoice.discountTotal),
    taxTotal: money(invoice.taxTotal),
    total,
    roundingDifference: total - lineSum,
    note:
      input.type === AccountingDocumentType.CREDIT_NOTE
        ? invoice.cancelReason
        : null,
  };
};

export interface ReceiptDocumentInput {
  idempotencyKey: string;
  payment: {
    id: string;
    contactId: string;
    amount: number;
    paidAt: Date;
    reference: string | null;
  };
  contact: { name: string; phone: string | null } | null;
  mappings: MappingLookup;
  settings: DocumentSettings;
}

/** A receipt recorded in the CRM, when the CRM owns payments (26.05). */
export const buildReceiptDocument = (
  input: ReceiptDocumentInput
): AccountingDocument => {
  const { payment, settings } = input;
  const total = fromRials(payment.amount, settings.currency, settings.rounding);
  return {
    type: AccountingDocumentType.RECEIPT,
    idempotencyKey: input.idempotencyKey,
    crmNumber: payment.id,
    reference: payment.reference,
    issueDate: payment.paidAt.toISOString().slice(0, DATE_LENGTH),
    dueDate: null,
    currency: settings.currency,
    counterparty: {
      code: input.mappings(
        AccountingMappingKind.COUNTERPARTY,
        payment.contactId
      ),
      crmId: payment.contactId,
      name: input.contact?.name ?? null,
      phone: input.contact?.phone ?? null,
    },
    revenueAccount: null,
    costCenter: input.mappings(
      AccountingMappingKind.COST_CENTER,
      ACCOUNTING_DEFAULT_KEY
    ),
    lines: [],
    subtotal: total,
    discountTotal: 0,
    taxTotal: 0,
    total,
    roundingDifference: 0,
    note: null,
  };
};
