import { formatDate, formatNumber } from '@/shared/utils/format';

import { EXT_TEXT as TEXT, listSeparator } from '../constants/ext-text';
import type { ObjectField, RecordValue } from '../hooks/types';

/** Shows a stored value the way its field type reads best. */
export const showValue = (field: ObjectField, value: RecordValue): string => {
  if (value === null || value === undefined || value === '') return '—';
  if (field.type === 'boolean') return value ? TEXT.YES : TEXT.NO;
  if (field.type === 'number' && typeof value === 'number')
    return formatNumber(value);
  if (field.type === 'date' && typeof value === 'string')
    return formatDate(value);
  return String(value);
};

/** Turns the form's text inputs back into typed values. */
export const readFormValues = (
  fields: ObjectField[],
  form: FormData
): Record<string, RecordValue> => {
  const data: Record<string, RecordValue> = {};
  for (const field of fields) {
    const raw = form.get(`field:${field.key}`);
    if (field.type === 'boolean') {
      data[field.key] = raw === 'on';
      continue;
    }
    const text = typeof raw === 'string' ? raw.trim() : '';
    if (!text) {
      data[field.key] = null;
      continue;
    }
    data[field.key] = field.type === 'number' ? Number(text) : text;
  }
  return data;
};

export const splitList = (text: string): string[] =>
  text
    .split(/[,،]/)
    .map(part => part.trim())
    .filter(Boolean);

export const joinList = (items: string[]): string =>
  items.join(listSeparator());
