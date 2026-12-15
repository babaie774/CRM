import {
  INVOICE_LAYOUT_HEADERS,
  LAYOUT_DOCUMENT_LABELS,
  VOUCHER_LAYOUT_HEADERS,
  VOUCHER_LINE_TEXT,
} from '../constant';
import { AccountingDocumentType, AccountingPreset } from '../enum';
import { AccountingDocument, AccountingDocumentLine } from '../interface';

import { toJalaliDate } from './jalali-date.util';

export type LayoutCell = string | number | null;

export interface LayoutTable {
  header: string[];
  rows: LayoutCell[][];
}

/** The ledger codes a voucher posts to, besides each document's revenue. */
export interface VoucherAccounts {
  receivable: string | null;
  tax: string | null;
  discount: string | null;
  bank: string | null;
}

const NO_LINE: AccountingDocumentLine = {
  description: '',
  productCode: null,
  unit: null,
  quantity: 0,
  unitPrice: 0,
  discount: 0,
  taxRate: 0,
  taxCode: null,
  taxAmount: 0,
  total: 0,
};

const linesOf = (document: AccountingDocument) =>
  document.lines.length ? document.lines : [NO_LINE];

const sepidarRows = (document: AccountingDocument): LayoutCell[][] =>
  linesOf(document).map(line => [
    LAYOUT_DOCUMENT_LABELS[document.type],
    document.crmNumber,
    toJalaliDate(document.issueDate),
    document.counterparty.code,
    document.counterparty.name,
    line.productCode,
    line.description,
    line.unit,
    line.quantity,
    line.unitPrice,
    line.discount,
    line.taxAmount,
    line.total,
    document.revenueAccount,
    document.costCenter,
    document.note,
  ]);

const mahakRows = (document: AccountingDocument): LayoutCell[][] =>
  linesOf(document).map(line => [
    LAYOUT_DOCUMENT_LABELS[document.type],
    document.crmNumber,
    toJalaliDate(document.issueDate),
    document.counterparty.code,
    document.counterparty.name,
    document.counterparty.phone,
    line.productCode,
    line.description,
    line.quantity,
    line.unitPrice,
    line.discount,
    line.taxAmount,
    line.total,
    document.note,
  ]);

interface Posting {
  account: string | null;
  detail: string | null;
  text: string;
  debit: number;
  credit: number;
}

/** Debit and credit lines of one document; they always balance. */
const postingsOf = (
  document: AccountingDocument,
  accounts: VoucherAccounts
): Posting[] => {
  const number = document.crmNumber;
  const name = document.counterparty.name ?? '';
  const detail = document.counterparty.code;
  if (
    document.type === AccountingDocumentType.RECEIPT ||
    document.type === AccountingDocumentType.SETTLEMENT
  ) {
    const text = VOUCHER_LINE_TEXT.RECEIPT(number, name);
    return [
      {
        account: accounts.bank,
        detail: null,
        text,
        debit: document.total,
        credit: 0,
      },
      {
        account: accounts.receivable,
        detail,
        text,
        debit: 0,
        credit: document.total,
      },
    ];
  }
  const revenue = document.total + document.discountTotal - document.taxTotal;
  const lines: Posting[] = [
    {
      account: accounts.receivable,
      detail,
      text: VOUCHER_LINE_TEXT.RECEIVABLE(number, name),
      debit: document.total,
      credit: 0,
    },
    {
      account: accounts.discount,
      detail: null,
      text: VOUCHER_LINE_TEXT.DISCOUNT(number),
      debit: document.discountTotal,
      credit: 0,
    },
    {
      account: document.revenueAccount,
      detail: null,
      text: VOUCHER_LINE_TEXT.REVENUE(number),
      debit: 0,
      credit: revenue,
    },
    {
      account: accounts.tax,
      detail: null,
      text: VOUCHER_LINE_TEXT.TAX(number),
      debit: 0,
      credit: document.taxTotal,
    },
  ].filter(line => line.debit !== 0 || line.credit !== 0);
  if (document.type !== AccountingDocumentType.CREDIT_NOTE) return lines;
  return lines.map(line => ({
    ...line,
    text: `${VOUCHER_LINE_TEXT.RETURN_PREFIX}${line.text}`,
    debit: line.credit,
    credit: line.debit,
  }));
};

const voucherRows = (
  document: AccountingDocument,
  accounts: VoucherAccounts
): LayoutCell[][] =>
  postingsOf(document, accounts).map((line, index) => [
    document.crmNumber,
    toJalaliDate(document.issueDate),
    index + 1,
    line.account,
    line.detail,
    document.costCenter,
    line.text,
    line.debit,
    line.credit,
  ]);

/**
 * A ready-made file for a known package (26.11): Sepidar and Mahak get one row
 * per invoice line, Hamkaran a balanced accounting voucher per document. Null
 * for the generic layout, which keeps its English columns.
 */
export const buildLayout = (
  preset: AccountingPreset,
  documents: AccountingDocument[],
  accounts: VoucherAccounts
): LayoutTable | null => {
  switch (preset) {
    case AccountingPreset.SEPIDAR:
      return {
        header: INVOICE_LAYOUT_HEADERS.sepidar,
        rows: documents.flatMap(sepidarRows),
      };
    case AccountingPreset.MAHAK:
      return {
        header: INVOICE_LAYOUT_HEADERS.mahak,
        rows: documents.flatMap(mahakRows),
      };
    case AccountingPreset.HAMKARAN:
      return {
        header: VOUCHER_LAYOUT_HEADERS,
        rows: documents.flatMap(document => voucherRows(document, accounts)),
      };
    default:
      return null;
  }
};
