import type { FieldKind, ReportRun } from '@/api';
import type { ExportCell } from '@/shared/utils/table-export';

export interface CellFormat {
  money: (rials: number) => string;
  date: (iso: string) => string;
  number: (value: number) => string;
  yes: string;
  no: string;
  none: string;
  list: string;
}

/** Words for the stored codes of one column. */
export type ValueLabels = Record<string, string>;

/** Big integers come back as strings; numeric kinds read them as numbers. */
const asNumber = (value: unknown, kind: FieldKind): number | null => {
  if (kind !== 'money' && kind !== 'number') return null;
  if (typeof value === 'number') return value;
  const isNumeric =
    typeof value === 'string' &&
    value.trim() !== '' &&
    Number.isFinite(Number(value));
  return isNumeric ? Number(value) : null;
};

/** The text a result cell shows on screen. */
export const cellText = (
  value: unknown,
  kind: FieldKind,
  format: CellFormat,
  labels?: ValueLabels
): string => {
  if (value === null || value === undefined || value === '') return format.none;
  if (Array.isArray(value)) return value.map(String).join(format.list);
  if (kind === 'bool') return value === true ? format.yes : format.no;
  const number = asNumber(value, kind);
  if (number !== null)
    return kind === 'money' ? format.money(number) : format.number(number);
  if (kind === 'date' && typeof value === 'string') return format.date(value);
  return labels?.[String(value)] ?? String(value);
};

/** Raw values for a file: numbers stay numbers so Excel can add them up. */
export const exportCell = (
  value: unknown,
  kind: FieldKind = 'text',
  labels?: ValueLabels
): ExportCell => {
  if (value === null || value === undefined) return null;
  const number = asNumber(value, kind);
  if (number !== null) return number;
  if (typeof value === 'number') return value;
  if (Array.isArray(value)) return value.map(String).join(', ');
  if (typeof value === 'boolean') return value ? 1 : 0;
  if (kind === 'date' && typeof value === 'string') return value.slice(0, 10);
  return labels?.[String(value)] ?? String(value);
};

export const exportTable = (
  run: ReportRun,
  label: (key: string) => string,
  values: Record<string, ValueLabels> = {}
): ExportCell[][] => [
  run.columns.map(column => label(column.key)),
  ...run.rows.map(row =>
    row.map((value, at) => {
      const column = run.columns[at];
      return exportCell(value, column?.kind, values[column?.key ?? '']);
    })
  ),
];

/** A file name from the report name, safe on every system. */
export const fileName = (name: string, extension: string): string =>
  `${name.trim().replace(/[\\/:*?"<>|]+/g, '-') || 'report'}.${extension}`;
