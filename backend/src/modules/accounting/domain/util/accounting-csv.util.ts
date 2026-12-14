import { parseCsv } from '@modules/base/core/domain/util';

import { CSV_BOM, IMPORT_HEADER_ALIASES } from '../constant';
import { ExternalBalance, ExternalSettlement } from '../interface';

import { parseFlexibleDate } from './jalali-date.util';

type Row = Record<string, string>;

/** Rows keyed by the lower-case header; null when a needed column is missing. */
const readTable = (text: string, needed: string[]): Row[] | null => {
  const [header, ...rows] = parseCsv(text);
  if (!header) return null;
  const names = header.map(name => {
    const clean = name.replace(CSV_BOM, '').trim();
    return IMPORT_HEADER_ALIASES[clean] ?? clean.toLowerCase();
  });
  if (needed.some(name => !names.includes(name))) return null;
  return rows.map(cells =>
    Object.fromEntries(
      names.map((name, index) => [name, (cells[index] ?? '').trim()])
    )
  );
};

const PERSIAN_ZERO = 0x06f0;
const ARABIC_ZERO = 0x0660;
const DIGIT_COUNT = 10;

/** Persian and Arabic digits become Latin ones; thousands marks go away. */
const latinDigits = (value: string): string =>
  Array.from(value, char => {
    const code = char.charCodeAt(0);
    for (const zero of [PERSIAN_ZERO, ARABIC_ZERO]) {
      if (code >= zero && code < zero + DIGIT_COUNT) {
        return String(code - zero);
      }
    }
    return char;
  }).join('');

const toNumber = (value: string | undefined): number | null => {
  if (!value) return null;
  const parsed = Number(latinDigits(value).replace(/[,\u066c]/g, ''));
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

/**
 * reference, amount, paid_at, and invoice_ref or invoice_number (26.09). The
 * Persian titles of the ready-made layouts and Jalali dates work too (26.11).
 */
export const parseSettlementsCsv = (
  text: string
): ParsedCsv<ExternalSettlement> | null => {
  const table = readTable(text, ['reference', 'amount', 'paid_at']);
  if (!table) return null;
  const rows: ExternalSettlement[] = [];
  for (const row of table) {
    const amount = toNumber(row.amount);
    const paidAt = parseFlexibleDate(latinDigits(row.paid_at));
    const keys = invoiceKeys(row);
    if (
      row.reference &&
      amount !== null &&
      amount > 0 &&
      paidAt !== null &&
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
