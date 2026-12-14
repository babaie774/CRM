import { InvoiceStatus } from '../enum';

import {
  computeLine,
  computeTotals,
  paymentStatus,
  splitInstallments,
  spreadPaid,
} from './invoice-math.util';

describe('invoice math', () => {
  it('computes a line: net after discount, tax on net', () => {
    expect(
      computeLine({
        quantity: 2,
        unitPrice: 5_000_000,
        discountAmount: 1_000_000,
        taxRate: 10,
      })
    ).toEqual({ net: 9_000_000, taxAmount: 900_000, lineTotal: 9_900_000 });
  });

  it('never lets a discount make a line negative', () => {
    expect(
      computeLine({
        quantity: 1,
        unitPrice: 100,
        discountAmount: 500,
        taxRate: 10,
      }).lineTotal
    ).toBe(0);
  });

  it('adds lines and an invoice-level discount', () => {
    const totals = computeTotals(
      [
        { quantity: 2, unitPrice: 5_000_000, discountAmount: 0, taxRate: 10 },
        { quantity: 1, unitPrice: 300_000, discountAmount: 0, taxRate: 0 },
      ],
      300_000
    );
    expect(totals).toEqual({
      subtotal: 10_300_000,
      discountTotal: 300_000,
      taxTotal: 1_000_000,
      total: 11_000_000,
    });
  });

  it('derives the payment status from the paid total', () => {
    expect(paymentStatus(1000, 0)).toBe(InvoiceStatus.ISSUED);
    expect(paymentStatus(1000, 400)).toBe(InvoiceStatus.PARTIALLY_PAID);
    expect(paymentStatus(1000, 1000)).toBe(InvoiceStatus.PAID);
  });

  it('splits instalments evenly and puts the remainder on the last one', () => {
    const parts = splitInstallments(11_300_000, 3);
    expect(parts).toEqual([3_766_666, 3_766_666, 3_766_668]);
    expect(parts.reduce((sum, part) => sum + part, 0)).toBe(11_300_000);
  });

  it('fills instalments with the paid total, oldest first', () => {
    expect(spreadPaid([100, 100, 100], 150)).toEqual([100, 50, 0]);
    expect(spreadPaid([100, 100], 0)).toEqual([0, 0]);
    expect(spreadPaid([100, 100], 500)).toEqual([100, 100]);
  });
});
