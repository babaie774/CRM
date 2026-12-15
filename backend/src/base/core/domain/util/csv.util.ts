/** Excel needs it to open UTF-8 (Persian) text correctly. */
export const CSV_BOM = '﻿';

const QUOTE = '"';

export const csvCell = (value: string | number | null | undefined): string => {
  const text = value === null || value === undefined ? '' : String(value);
  return /[",\n\r]/.test(text)
    ? `${QUOTE}${text.replace(/"/g, '""')}${QUOTE}`
    : text;
};

/** Header row plus rows, with a BOM. */
export const toCsv = (
  header: string[],
  rows: (string | number | null)[][]
): string =>
  CSV_BOM + [header, ...rows].map(row => row.map(csvCell).join(',')).join('\n');

/**
 * RFC 4180 rows: quoted cells may hold commas, quotes ("") and line breaks.
 * A leading BOM and empty lines are dropped.
 */
export const parseCsv = (text: string): string[][] => {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let isQuoted = false;
  const source = text.startsWith(CSV_BOM) ? text.slice(1) : text;
  const endRow = (): void => {
    row.push(cell);
    if (row.some(value => value.trim() !== '')) rows.push(row);
    row = [];
    cell = '';
  };
  for (let index = 0; index < source.length; index += 1) {
    const char = source[index];
    if (isQuoted) {
      if (char === QUOTE && source[index + 1] === QUOTE) {
        cell += QUOTE;
        index += 1;
      } else if (char === QUOTE) {
        isQuoted = false;
      } else {
        cell += char;
      }
    } else if (char === QUOTE) {
      isQuoted = true;
    } else if (char === ',') {
      row.push(cell);
      cell = '';
    } else if (char === '\n') {
      endRow();
    } else if (char !== '\r') {
      cell += char;
    }
  }
  endRow();
  return rows;
};
