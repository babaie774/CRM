import { PackageKey } from '@modules/base/auth/domain/enum';

/** How a column's text is read and checked before it reaches a target. */
export enum ImportFieldKind {
  TEXT = 'text',
  PHONE = 'phone',
  EMAIL = 'email',
  /** A whole number of tomans; rial files are divided by 10 first. */
  MONEY = 'money',
  NUMBER = 'number',
  /** Solar Hijri or Gregorian; stored as YYYY-MM-DD. */
  DATE = 'date',
}

export interface ImportField {
  key: string;
  kind: ImportFieldKind;
  isRequired: boolean;
  /** Column names that map to this field without help (any source). */
  aliases: string[];
}

/** One row after mapping and checking: values by field key, never empty strings. */
export type ImportRow = Partial<Record<string, string>>;

/** Cuts text to a column's length, so a long cell never fails the row. */
export const cutTo = (
  value: string | undefined,
  length: number
): string | null => (value ? value.slice(0, length) : null);

/** Why a valid row was still not imported. */
export enum ImportSkipReason {
  DUPLICATE = 'duplicate',
  /** A value the row needs in another form (e.g. a name or first and last name). */
  MISSING_VALUE = 'missing_value',
  /** The linked record (e.g. a pipeline stage) does not exist here. */
  NOT_FOUND = 'not_found',
}

export interface ImportOptions {
  isDuplicateAllowed: boolean;
}

/**
 * Something a file can be imported into (contacts, deals, invoices,
 * history). importRow runs for the request's tenant, one row at a time.
 */
export interface ImportTarget {
  readonly key: string;
  readonly packageKey: PackageKey;
  readonly order: number;
  readonly fields: ImportField[];
  /** Null when the row was imported, else why it was skipped. */
  importRow(
    row: ImportRow,
    options: ImportOptions
  ): Promise<ImportSkipReason | null>;
}
