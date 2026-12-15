import {
  normalizeEmail,
  normalizePhone,
  toLatinDigits,
} from '@modules/base/core/domain/util';
import {
  ImportField,
  ImportFieldKind,
} from '@modules/base/data-import/domain/interface';

import { IMPORT_CELL_MAX_LENGTH, RIALS_PER_TOMAN } from '../constant';
import { ImportMoneyUnit, ImportProblem } from '../enum';

import { jalaliToGregorian } from './jalali.util';

const MOBILE_WITHOUT_ZERO = /^9\d{9}$/;
const PHONE_SHAPE = /^\+?\d{5,15}$/;
const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_SHAPE = /^(\d{4})[/\-.](\d{1,2})[/\-.](\d{1,2})/;
/** Years below this are Solar Hijri. */
const FIRST_GREGORIAN_YEAR = 1700;
const MONTHS = 12;
const LONGEST_MONTH = 31;
const GROUPING = /[,\s\u066c\u060c']/g;

export type CellResult = { value: string | null } | { problem: ImportProblem };

/** Compares column names: case, spaces, ZWNJ, dashes and Arabic letters aside. */
export const normalizeHeader = (value: string): string =>
  value
    .trim()
    .toLowerCase()
    .replace(/\u064a/g, '\u06cc')
    .replace(/\u0643/g, '\u06a9')
    .replace(/[\s‌_\-:*.()]/g, '');

/** Which column feeds each field, by the column names the fields know. */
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
    mapping[field.key] = index >= 0 ? index : null;
    if (index >= 0) used.add(index);
  }
  return mapping;
};

const readDate = (text: string): string | null => {
  const match = DATE_SHAPE.exec(toLatinDigits(text));
  if (!match) return null;
  const [year, month, day] = match.slice(1).map(Number);
  if (month < 1 || month > MONTHS || day < 1 || day > LONGEST_MONTH) {
    return null;
  }
  if (year < FIRST_GREGORIAN_YEAR) return jalaliToGregorian(year, month, day);
  const iso = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  return Number.isNaN(Date.parse(`${iso}T00:00:00Z`)) ? null : iso;
};

const readNumber = (text: string): number | null => {
  const clean = toLatinDigits(text)
    .replace(GROUPING, '')
    .replace('\u066b', '.');
  if (!/^-?\d+(\.\d+)?$/.test(clean)) return null;
  return Number(clean);
};

/** Reads one cell as its field's kind; empty cells are null. */
export const readCell = (
  field: ImportField,
  raw: string | undefined,
  moneyUnit: ImportMoneyUnit
): CellResult => {
  const text = (raw ?? '').trim();
  if (!text) {
    return field.isRequired
      ? { problem: ImportProblem.REQUIRED }
      : { value: null };
  }
  if (text.length > IMPORT_CELL_MAX_LENGTH) {
    return { problem: ImportProblem.TOO_LONG };
  }
  switch (field.kind) {
    case ImportFieldKind.PHONE: {
      const phone = normalizePhone(text);
      const local = MOBILE_WITHOUT_ZERO.test(phone) ? `0${phone}` : phone;
      return PHONE_SHAPE.test(local)
        ? { value: local }
        : { problem: ImportProblem.PHONE };
    }
    case ImportFieldKind.EMAIL: {
      const email = normalizeEmail(text);
      return EMAIL_SHAPE.test(email)
        ? { value: email }
        : { problem: ImportProblem.EMAIL };
    }
    case ImportFieldKind.NUMBER: {
      const number = readNumber(text);
      return number === null
        ? { problem: ImportProblem.NUMBER }
        : { value: String(number) };
    }
    case ImportFieldKind.MONEY: {
      const number = readNumber(text);
      if (number === null || number < 0) {
        return { problem: ImportProblem.NUMBER };
      }
      const tomans =
        moneyUnit === ImportMoneyUnit.RIAL ? number / RIALS_PER_TOMAN : number;
      return { value: String(Math.round(tomans)) };
    }
    case ImportFieldKind.DATE: {
      const date = readDate(text);
      return date ? { value: date } : { problem: ImportProblem.DATE };
    }
    default:
      return { value: text };
  }
};
