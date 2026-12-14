import type { CustomField, CustomFieldScalar } from '../hooks/types';

export type DraftValue = string | boolean | string[];

const MINUTES_IN_MS = 60_000;
const DATETIME_INPUT_LENGTH = 16;

export const OPTION_TYPES: CustomField['type'][] = ['select', 'multi_select'];

/** A field with a show-if condition appears only when the other field matches. */
export const isFieldShown = (
  field: CustomField,
  values: Record<string, CustomFieldScalar | DraftValue>
): boolean => {
  if (!field.condition) return true;
  const other = values[field.condition.fieldKey];
  return Array.isArray(other)
    ? other.includes(field.condition.equals)
    : String(other ?? '') === field.condition.equals;
};

const toLocalInput = (iso: string): string => {
  const date = new Date(iso);
  return new Date(date.getTime() - date.getTimezoneOffset() * MINUTES_IN_MS)
    .toISOString()
    .slice(0, DATETIME_INPUT_LENGTH);
};

/** Stored value -> form value. */
export const toDraft = (
  field: CustomField,
  value: CustomFieldScalar | undefined
): DraftValue => {
  if (field.type === 'boolean') return value === true;
  if (field.type === 'multi_select') return Array.isArray(value) ? value : [];
  if (value === null || value === undefined) return '';
  if (field.type === 'datetime') return toLocalInput(String(value));
  return String(value);
};

/** Form value -> what the API takes; empty means cleared. */
export const fromDraft = (
  field: CustomField,
  draft: DraftValue
): CustomFieldScalar => {
  if (typeof draft === 'boolean' || Array.isArray(draft)) return draft;
  const text = draft.trim();
  if (!text) return null;
  if (field.type === 'number') return Number(text);
  if (field.type === 'datetime') return new Date(text).toISOString();
  return text;
};

/** Groups fields by section, in their saved order; null section first. */
export const groupBySection = (
  fields: CustomField[],
  generalLabel: string
): { section: string; fields: CustomField[] }[] => {
  const groups = new Map<string, CustomField[]>();
  [...fields]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .forEach(field => {
      const section = field.section ?? generalLabel;
      groups.set(section, [...(groups.get(section) ?? []), field]);
    });
  return [...groups].map(([section, items]) => ({ section, fields: items }));
};
