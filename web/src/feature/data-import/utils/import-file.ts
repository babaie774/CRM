import { parseCsv } from '@/shared/utils/csv';
import { parseXlsx } from '@/shared/utils/xlsx';

import type { ImportField } from '../hooks/types';

const XLSX_PATTERN = /\.xlsx$/i;
const CELL_LIMIT = 2000;
const CSV_BOM = String.fromCharCode(0xfeff);
const ARABIC_YEH = String.fromCharCode(0x064a);
const ARABIC_KAF = String.fromCharCode(0x0643);
const PERSIAN_YEH = String.fromCharCode(0x06cc);
const PERSIAN_KAF = String.fromCharCode(0x06a9);

export interface ImportTable {
  header: string[];
  rows: string[][];
}

/** First row is the header; every row is cut to the header's width. */
export const readImportFile = async (file: File): Promise<ImportTable> => {
  const all = XLSX_PATTERN.test(file.name)
    ? await parseXlsx(await file.arrayBuffer())
    : parseCsv(await file.text());
  const [head = [], ...rest] = all;
  const header = head.map(cell => cell.trim());
  const width = header.length;
  const rows = rest.map(cells =>
    Array.from({ length: width }, (_, index) =>
      (cells[index] ?? '').trim().slice(0, CELL_LIMIT)
    )
  );
  return { header, rows };
};

/** The same matching as the server: case, spaces, Arabic letters ignored. */
export const normalizeHeader = (value: string): string =>
  value
    .trim()
    .toLowerCase()
    .replaceAll(ARABIC_YEH, PERSIAN_YEH)
    .replaceAll(ARABIC_KAF, PERSIAN_KAF)
    .replace(/[\s‌_\-:*.()]/g, '');

export const autoMap = (
  header: string[],
  fields: ImportField[]
): Record<string, number | null> => {
  const columns = header.map(normalizeHeader);
  const used = new Set<number>();
  const mapping: Record<string, number | null> = {};
  for (const field of fields) {
    const names = [field.key, ...field.aliases].map(normalizeHeader);
    const index = columns.findIndex(
      (column, at) => !used.has(at) && names.includes(column)
    );
    mapping[field.key] = index < 0 ? null : index;
    if (index >= 0) used.add(index);
  }
  return mapping;
};

const csvCell = (value: string): string =>
  /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;

/** A CSV (opens in Excel with Persian text) of the rows that did not go in. */
export const reportCsv = (head: string[], lines: string[][]): Blob =>
  new Blob(
    [
      CSV_BOM +
        [head, ...lines].map(line => line.map(csvCell).join(',')).join('\n'),
    ],
    { type: 'text/csv;charset=utf-8' }
  );

/** The rows in parts of the size the server takes in one request. */
export const chunks = <T>(items: T[], size: number): T[][] =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, index) =>
    items.slice(index * size, (index + 1) * size)
  );
