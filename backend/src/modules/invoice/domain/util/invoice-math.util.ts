import { InvoiceStatus } from '../enum';

const PERCENT = 100;

export interface LineInput {
  quantity: number;
  unitPrice: number;
  discountAmount: number;
  taxRate: number;
}

export interface LineAmounts {
  net: number;
  taxAmount: number;
  lineTotal: number;
}

export interface InvoiceTotals {
  subtotal: number;
  discountTotal: number;
  taxTotal: number;
  total: number;
}

/** Net = qty x price - discount; tax is a rounded percent of net (18.05). */
export const computeLine = (line: LineInput): LineAmounts => {
  const gross = Math.round(line.quantity * line.unitPrice);
  const net = Math.max(gross - line.discountAmount, 0);
  const taxAmount = Math.round((net * line.taxRate) / PERCENT);
  return { net, taxAmount, lineTotal: net + taxAmount };
};

export const computeTotals = (
  lines: LineInput[],
  invoiceDiscount = 0
): InvoiceTotals => {
  const totals = lines.reduce(
    (sum, line) => {
      const amounts = computeLine(line);
      return {
        subtotal: sum.subtotal + Math.round(line.quantity * line.unitPrice),
        discountTotal: sum.discountTotal + line.discountAmount,
        taxTotal: sum.taxTotal + amounts.taxAmount,
        total: sum.total + amounts.lineTotal,
      };
    },
    { subtotal: 0, discountTotal: 0, taxTotal: 0, total: 0 }
  );
  const discount = Math.min(invoiceDiscount, totals.total);
  return {
    ...totals,
    discountTotal: totals.discountTotal + discount,
    total: totals.total - discount,
  };
};

/** Status of an issued invoice from what is paid. */
export const paymentStatus = (
  total: number,
  paidTotal: number
): InvoiceStatus => {
  if (paidTotal <= 0) return InvoiceStatus.ISSUED;
  return paidTotal >= total ? InvoiceStatus.PAID : InvoiceStatus.PARTIALLY_PAID;
};

/** Splits an amount into equal instalments; the last one takes the remainder. */
export const splitInstallments = (amount: number, count: number): number[] => {
  const base = Math.floor(amount / count);
  return Array.from({ length: count }, (_, index) =>
    index === count - 1 ? amount - base * (count - 1) : base
  );
};

/** Spreads the paid total over instalments, oldest first. */
export const spreadPaid = (amounts: number[], paidTotal: number): number[] => {
  let remaining = paidTotal;
  return amounts.map(amount => {
    const paid = Math.min(amount, Math.max(remaining, 0));
    remaining -= paid;
    return paid;
  });
};
