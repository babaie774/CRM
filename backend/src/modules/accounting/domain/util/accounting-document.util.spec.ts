import {
  AccountingCurrency,
  AccountingDocumentType,
  AccountingMappingKind,
  AccountingRounding,
} from '../enum';

import { buildInvoiceDocument } from './accounting-document.util';

const codes: Record<string, string> = {
  [`${AccountingMappingKind.COUNTERPARTY}:c1`]: 'CUST-7',
  [`${AccountingMappingKind.PRODUCT}:p1`]: 'ITEM-1',
  [`${AccountingMappingKind.TAX_CODE}:10`]: 'VAT10',
  [`${AccountingMappingKind.REVENUE_ACCOUNT}:default`]: '6101',
};

const invoice = {
  id: 'i1',
  number: 42,
  contactId: 'c1',
  issueDate: '2026-01-05',
  dueDate: null,
  subtotal: 30_005,
  discountTotal: 0,
  taxTotal: 3_000,
  total: 33_005,
  cancelReason: 'duplicate',
  lines: [
    {
      productId: 'p1',
      description: 'A',
      unit: null,
      quantity: 1,
      unitPrice: 15_005,
      discountAmount: 0,
      taxRate: 10,
      taxAmount: 1_500,
      lineTotal: 16_505,
    },
    {
      productId: null,
      description: 'B',
      unit: null,
      quantity: 1,
      unitPrice: 15_000,
      discountAmount: 0,
      taxRate: 10,
      taxAmount: 1_500,
      lineTotal: 16_500,
    },
  ],
};

describe('buildInvoiceDocument', () => {
  const build = (
    type: AccountingDocumentType.INVOICE | AccountingDocumentType.CREDIT_NOTE
  ) =>
    buildInvoiceDocument({
      type,
      idempotencyKey: `${type}:i1`,
      invoice,
      contact: { name: 'Ali', phone: '09120000000' },
      reference: type === AccountingDocumentType.CREDIT_NOTE ? 'ACC-9' : null,
      mappings: (kind, key) => codes[`${kind}:${key}`] ?? null,
      settings: {
        currency: AccountingCurrency.IRT,
        rounding: AccountingRounding.HALF_UP,
      },
    });

  it('converts to Tomans, fills codes and states the rounding difference', () => {
    const document = build(AccountingDocumentType.INVOICE);
    expect(document.counterparty.code).toBe('CUST-7');
    expect(document.revenueAccount).toBe('6101');
    expect(document.costCenter).toBeNull();
    expect(document.lines[0]).toMatchObject({
      productCode: 'ITEM-1',
      taxCode: 'VAT10',
      total: 1_651,
    });
    expect(document.lines[1].productCode).toBeNull();
    expect(document.total).toBe(3_301);
    expect(document.roundingDifference).toBe(3_301 - (1_651 + 1_650));
    expect(document.note).toBeNull();
  });

  it('carries the cross reference and reason on a return from sale', () => {
    const document = build(AccountingDocumentType.CREDIT_NOTE);
    expect(document.reference).toBe('ACC-9');
    expect(document.note).toBe('duplicate');
  });
});
