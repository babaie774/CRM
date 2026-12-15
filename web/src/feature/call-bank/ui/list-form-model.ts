import type { CodeEffect } from '../constants/call-bank-text';
import type {
  CallList,
  CallListField,
  CallListKind,
  CallOutcomeCode,
  SaveCallListInput,
} from '../hooks/types';

import { toNumber } from './call-bank-ui';

const DEFAULT_LOCK_MINUTES = 10;
const DEFAULT_RETRY_HOURS = 4;

export interface CodeRow {
  key: string;
  label: string;
  effect: CodeEffect;
  retryInHours: string;
  taskInDays: string;
}

export interface ListFormValues {
  name: string;
  kind: CallListKind;
  lockMinutes: string;
  isAssignToCaller: boolean;
  isArchived: boolean;
  fields: CallListField[];
  codes: CodeRow[];
}

const effectOf = (code: CallOutcomeCode): CodeEffect => {
  if (code.isDoNotContact) return 'dnc';
  if (code.isToSales) return 'sales';
  if (code.isClosing) return 'close';
  return code.retryInHours === null ? 'none' : 'retry';
};

export const toCodeRow = (code: CallOutcomeCode): CodeRow => ({
  key: code.key,
  label: code.label,
  effect: effectOf(code),
  retryInHours: code.retryInHours === null ? '' : String(code.retryInHours),
  taskInDays: code.taskInDays === null ? '' : String(code.taskInDays),
});

const toCode = (row: CodeRow): CallOutcomeCode => ({
  key: row.key,
  label: row.label.trim(),
  isClosing: row.effect === 'close',
  isToSales: row.effect === 'sales',
  isDoNotContact: row.effect === 'dnc',
  retryInHours:
    row.effect === 'retry'
      ? toNumber(row.retryInHours, DEFAULT_RETRY_HOURS)
      : null,
  taskInDays: row.taskInDays.trim() ? toNumber(row.taskInDays) : null,
});

/** A key the API accepts that no other row uses yet. */
export const nextKey = (prefix: string, used: { key: string }[]): string => {
  let index = used.length + 1;
  while (used.some(row => row.key === `${prefix}_${index}`)) index += 1;
  return `${prefix}_${index}`;
};

export const initialValues = (list?: CallList): ListFormValues => ({
  name: list?.name ?? '',
  kind: list?.kind ?? 'raw',
  lockMinutes: String(list?.lockMinutes ?? DEFAULT_LOCK_MINUTES),
  isAssignToCaller: list?.isAssignToCaller ?? true,
  isArchived: list?.isArchived ?? false,
  fields: list?.fields ?? [],
  codes: (list?.codes ?? []).map(toCodeRow),
});

export const toInput = (
  values: ListFormValues,
  isNew: boolean
): SaveCallListInput => ({
  name: values.name.trim(),
  kind: values.kind,
  lockMinutes: toNumber(values.lockMinutes, DEFAULT_LOCK_MINUTES),
  isAssignToCaller: values.isAssignToCaller,
  isArchived: values.isArchived,
  fields: values.fields.map(field => ({ ...field, label: field.label.trim() })),
  codes: isNew ? undefined : values.codes.map(toCode),
});
