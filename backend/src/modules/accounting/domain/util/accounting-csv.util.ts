import { parseCsv } from '@modules/base/core/domain/util';

import { ExternalBalance, ExternalSettlement } from '../interface';

type Row = Record<string, string>;

/** Rows keyed by the lower-case header; null when a needed column is missing. */
const readTable = (text: string, needed: string[]): Row[] | null => {
  const [header, ...rows] = parseCsv(text);
  if (!header) return null;
  const names = header.map(name => name.trim().toLowerCase());
  if (needed.some(name => !names.includes(name))) return null;
  return rows.map(cells =>
    Object.fromEntries(
      names.map((name, index) => [name, (cells[index] ?? '').trim()])
    )
  );
};

const toNumber = (value: string | undefined): number | null => {
  if (!value) return null;
  const parsed = Number(value.replace(/,/g, ''));
  return Number.isFinite(parsed) ? parsed : null;
};

const invoiceKeys = (
  row: Row
): Pick<ExternalBalance, 'invoiceRef' | 'invoiceNumber'> => ({
  invoiceRef: row.invoice_ref || null,
  invoiceNumber: toNumber(row.invoice_number),
});

export interface ParsedCsv<T> {
  rows: T[];
  invalid: number;
}

/** reference, amount, paid_at, and invoice_ref or invoice_number (26.09). */
export const parseSettlementsCsv = (
  text: string
): ParsedCsv<ExternalSettlement> | null => {
  const table = readTable(text, ['reference', 'amount', 'paid_at']);
  if (!table) return null;
  const rows: ExternalSettlement[] = [];
  for (const row of table) {
    const amount = toNumber(row.amount);
    const paidAt = new Date(row.paid_at);
    const keys = invoiceKeys(row);
    if (
      row.reference &&
      amount !== null &&
      amount > 0 &&
      !Number.isNaN(paidAt.getTime()) &&
      (keys.invoiceRef || keys.invoiceNumber !== null)
    ) {
      rows.push({ reference: row.reference, amount, paidAt, ...keys });
    }
  }
  return { rows, invalid: table.length - rows.length };
};

/** balance, and invoice_ref or invoice_number (26.08). */
export const parseBalancesCsv = (
  text: string
): ParsedCsv<ExternalBalance> | null => {
  const table = readTable(text, ['balance']);
  if (!table) return null;
  const rows: ExternalBalance[] = [];
  for (const row of table) {
    const balance = toNumber(row.balance);
    const keys = invoiceKeys(row);
    if (balance !== null && (keys.invoiceRef || keys.invoiceNumber !== null)) {
      rows.push({ balance, ...keys });
    }
  }
  return { rows, invalid: table.length - rows.length };
};
