import { normalizePhone } from '@modules/base/core/domain/util';

import {
  CALL_BANK_MESSAGES as M,
  MS_IN_HOUR,
  VALUE_MAX_LENGTH,
} from '../constant';
import { BankRecordStatus, CallListKind } from '../enum';
import {
  ImportRow,
  ListField,
  OutcomeCode,
  RecordData,
} from '../interface/call-bank.types';

const IRAN_MOBILE_OR_LANDLINE = /^0\d{10}$/;
const FOREIGN = /^\+\d{8,15}$/;
const NO_ANSWER_RETRY_HOURS = 4;
const BUSY_RETRY_HOURS = 1;

/** A normalised phone, or null when it is not a phone at all (27.13). */
export const cleanPhone = (value: unknown): string | null => {
  if (typeof value !== 'string' || !value.trim()) return null;
  const phone = normalizePhone(value);
  return IRAN_MOBILE_OR_LANDLINE.test(phone) || FOREIGN.test(phone)
    ? phone
    : null;
};

/** A trimmed short text; anything that is not a string counts as empty. */
export const cut = (value: unknown): string | null =>
  typeof value === 'string' && value.trim()
    ? value.trim().slice(0, VALUE_MAX_LENGTH)
    : null;

export interface RawRow {
  phone: string;
  name?: string | null;
  parentPhone?: string | null;
  city?: string | null;
  data?: RecordData;
}

/** One mapped file row ready to insert, or null when its phone is unusable. */
export const toImportRow = (
  raw: RawRow,
  fields: ListField[]
): ImportRow | null => {
  const phone = cleanPhone(raw.phone);
  if (!phone) return null;
  const keys = new Set(fields.map(field => field.key));
  const data: RecordData = {};
  for (const [key, value] of Object.entries(raw.data ?? {})) {
    const text = cut(value);
    if (keys.has(key) && text) data[key] = text;
  }
  return {
    phone,
    name: cut(raw.name),
    parentPhone: cleanPhone(raw.parentPhone),
    city: cut(raw.city),
    data,
  };
};

/** Required fields still empty; raw data must fill them before sales (27.07). */
export const missingFields = (
  kind: CallListKind,
  fields: ListField[],
  data: RecordData
): ListField[] =>
  kind === CallListKind.RAW
    ? fields.filter(field => field.isRequired && !data[field.key]?.trim())
    : [];

export interface OutcomeState {
  status: BankRecordStatus;
  nextCallAt: Date | null;
}

/** Where a record goes after a result code (27.06, 27.10). */
export const outcomeState = (code: OutcomeCode, now: Date): OutcomeState => {
  if (code.isDoNotContact) {
    return { status: BankRecordStatus.DNC, nextCallAt: null };
  }
  if (code.isToSales) {
    return { status: BankRecordStatus.SALES, nextCallAt: null };
  }
  if (code.isClosing) {
    return { status: BankRecordStatus.CLOSED, nextCallAt: null };
  }
  if (code.retryInHours) {
    return {
      status: BankRecordStatus.ACTIVE,
      nextCallAt: new Date(now.getTime() + code.retryInHours * MS_IN_HOUR),
    };
  }
  return { status: BankRecordStatus.CALLED, nextCallAt: null };
};

/** Default result codes for a new list; the manager edits them (27.12). */
export const defaultCodes = (kind: CallListKind): OutcomeCode[] => {
  const base = (
    key: string,
    label: string,
    effect: Partial<OutcomeCode>
  ): OutcomeCode => ({
    key,
    label,
    isClosing: false,
    isToSales: false,
    isDoNotContact: false,
    retryInHours: null,
    taskInDays: null,
    ...effect,
  });
  const codes = [
    base('no_answer', M.CODE_NO_ANSWER, {
      retryInHours: NO_ANSWER_RETRY_HOURS,
    }),
    base('busy', M.CODE_BUSY, { retryInHours: BUSY_RETRY_HOURS }),
    base('call_later', M.CODE_CALL_LATER, { taskInDays: 1 }),
    base('not_interested', M.CODE_NOT_INTERESTED, {}),
    base('wrong_number', M.CODE_WRONG_NUMBER, { isClosing: true }),
    base('never', M.CODE_NEVER, { isDoNotContact: true }),
  ];
  const sales = base('to_sales', M.CODE_TO_SALES, { isToSales: true });
  return kind === CallListKind.RAW ? [...codes, sales] : [sales, ...codes];
};
