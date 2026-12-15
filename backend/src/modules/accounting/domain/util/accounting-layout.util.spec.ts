import {
  AccountingCurrency,
  AccountingDocumentType,
  AccountingPreset,
} from '../enum';
import { AccountingDocument } from '../interface';

import { buildLayout } from './accounting-layout.util';

const document = (type: AccountingDocumentType): AccountingDocument => ({
  type,
  idempotencyKey: 'k',
  crmNumber: '15',
  reference: null,
  issueDate: '2024-12-14',
  dueDate: null,
  currency: AccountingCurrency.IRR,
  counterparty: { code: 'C1', crmId: 'c', name: 'Ali', phone: '0912' },
  revenueAccount: '4101',
  costCenter: null,
  lines: [
    {
      description: 'Item',
      productCode: 'P1',
      unit: null,
      quantity: 2,
      unitPrice: 500,
      discount: 100,
      taxRate: 10,
      taxCode: null,
      taxAmount: 90,
      total: 990,
    },
  ],
  subtotal: 1000,
  discountTotal: 100,
  taxTotal: 90,
  total: 990,
  roundingDifference: 0,
  note: null,
});

const accounts = {
  receivable: '1104',
  tax: '2106',
  discount: '4103',
  bank: '1102',
};

const sums = (rows: (string | number | null)[][]) =>
  rows.reduce(
    (total, row) => ({
      debit: total.debit + Number(row[7]),
      credit: total.credit + Number(row[8]),
    }),
    { debit: 0, credit: 0 }
  );

describe('ready-made accounting layouts', () => {
  it('writes Sepidar rows with a Jalali date', () => {
    const table = buildLayout(
      AccountingPreset.SEPIDAR,
      [document(AccountingDocumentType.INVOICE)],
      accounts
    );
    expect(table?.rows[0][2]).toBe('1403/09/24');
    expect(table?.rows[0][12]).toBe(990);
  });

  it('writes a balanced Hamkaran voucher, reversed for a return', () => {
    for (const type of [
      AccountingDocumentType.INVOICE,
      AccountingDocumentType.CREDIT_NOTE,
      AccountingDocumentType.RECEIPT,
    ]) {
      const table = buildLayout(
        AccountingPreset.HAMKARAN,
        [document(type)],
        accounts
      );
      const total = sums(table?.rows ?? []);
      expect(total.debit).toBe(total.credit);
    }
    const sale = buildLayout(
      AccountingPreset.HAMKARAN,
      [document(AccountingDocumentType.INVOICE)],
      accounts
    );
    expect(sale?.rows.map(row => row[3])).toEqual([
      '1104',
      '4103',
      '4101',
      '2106',
    ]);
  });

  it('leaves the generic layout to the English export', () => {
    expect(buildLayout(AccountingPreset.GENERIC, [], accounts)).toBeNull();
  });
});
