import { parseBalancesCsv, parseSettlementsCsv } from './accounting-csv.util';

describe('accounting CSV', () => {
  it('reads settlements and counts bad rows', () => {
    const parsed = parseSettlementsCsv(
      'Reference,Invoice_Number,Amount,Paid_At\nR1,12,"1,500",2026-01-02\nR2,,100,2026-01-02\nR3,13,abc,2026-01-02\n'
    );
    expect(parsed?.invalid).toBe(2);
    expect(parsed?.rows).toEqual([
      {
        reference: 'R1',
        invoiceRef: null,
        invoiceNumber: 12,
        amount: 1500,
        paidAt: new Date('2026-01-02'),
      },
    ]);
  });

  it('refuses a file without the needed columns', () => {
    expect(parseSettlementsCsv('reference,amount\nR1,5')).toBeNull();
    expect(parseBalancesCsv('invoice_ref\nA')).toBeNull();
  });

  it('reads balances by reference or number', () => {
    expect(parseBalancesCsv('invoice_ref,balance\nACC-1,0\n,7')?.rows).toEqual([
      { invoiceRef: 'ACC-1', invoiceNumber: null, balance: 0 },
    ]);
  });
});

describe('Persian settlement uploads (26.11)', () => {
  it('reads Persian titles, Persian digits and Jalali dates', () => {
    const parsed = parseSettlementsCsv(
      '﻿شماره مرجع,مبلغ,تاریخ پرداخت,شماره فاکتور\nR-1,۱۲۰٬۰۰۰,۱۴۰۳/۰۹/۲۴,۱۵\n'
    );
    expect(parsed?.invalid).toBe(0);
    expect(parsed?.rows[0]).toMatchObject({
      reference: 'R-1',
      amount: 120000,
      invoiceNumber: 15,
    });
    expect(parsed?.rows[0].paidAt.toISOString().slice(0, 10)).toBe(
      '2024-12-14'
    );
  });
});
