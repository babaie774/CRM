import { RoleType } from '@modules/base/auth/domain/enum';

import {
  CUSTOM_FIELD_LONG_TEXT_MAX_LENGTH,
  CUSTOM_FIELD_TEXT_MAX_LENGTH,
} from '../constant';
import { CustomFieldDefinition, CustomFieldScalar } from '../entity';
import { CustomFieldType } from '../enum';

import { evaluateFormula } from './formula.util';

export type FieldShape = Pick<
  CustomFieldDefinition,
  'key' | 'type' | 'options' | 'visibleRoles' | 'condition' | 'formula'
>;

/** A normalized value, or undefined when the raw value is not valid for the field. */
export type NormalizedValue = CustomFieldScalar | undefined;

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const text = (raw: unknown, max: number): NormalizedValue => {
  if (typeof raw !== 'string') return undefined;
  const value = raw.trim();
  return value.length <= max ? value || null : undefined;
};

const number = (raw: unknown): NormalizedValue => {
  const value = typeof raw === 'string' && raw.trim() ? Number(raw) : raw;
  return typeof value === 'number' && Number.isFinite(value)
    ? value
    : undefined;
};

const date = (raw: unknown): NormalizedValue =>
  typeof raw === 'string' &&
  DATE_ONLY.test(raw) &&
  !Number.isNaN(Date.parse(`${raw}T00:00:00Z`))
    ? raw
    : undefined;

const dateTime = (raw: unknown): NormalizedValue => {
  if (typeof raw !== 'string') return undefined;
  const at = new Date(raw);
  return Number.isNaN(at.getTime()) ? undefined : at.toISOString();
};

const multi = (raw: unknown, options: string[]): NormalizedValue => {
  if (!Array.isArray(raw)) return undefined;
  const unique = Array.from(new Set(raw));
  return unique.every(
    item => typeof item === 'string' && options.includes(item)
  )
    ? (unique as string[])
    : undefined;
};

/**
 * Checks and normalizes one value for its field. null or '' clears the
 * value; computed fields are never written.
 */
export const normalizeFieldValue = (
  field: FieldShape,
  raw: unknown
): NormalizedValue => {
  if (raw === null || raw === '') return null;
  switch (field.type) {
    case CustomFieldType.TEXT:
      return text(raw, CUSTOM_FIELD_TEXT_MAX_LENGTH);
    case CustomFieldType.LONG_TEXT:
      return text(raw, CUSTOM_FIELD_LONG_TEXT_MAX_LENGTH);
    case CustomFieldType.NUMBER:
      return number(raw);
    case CustomFieldType.DATE:
      return date(raw);
    case CustomFieldType.DATETIME:
      return dateTime(raw);
    case CustomFieldType.BOOLEAN:
      return typeof raw === 'boolean' ? raw : undefined;
    case CustomFieldType.SELECT:
      return typeof raw === 'string' && field.options.includes(raw)
        ? raw
        : undefined;
    case CustomFieldType.MULTI_SELECT:
      return multi(raw, field.options);
    case CustomFieldType.CONTACT_REF:
    case CustomFieldType.PRODUCT_REF:
      return typeof raw === 'string' && UUID.test(raw) ? raw : undefined;
    default:
      return undefined;
  }
};

/** Role visibility (11.12): an empty list means everyone. */
export const canRoleSeeField = (field: FieldShape, role: RoleType): boolean =>
  !field.visibleRoles.length || field.visibleRoles.includes(role);

/** Condition (11.07): shown when there is none or the other field has the value. */
export const isFieldShown = (
  field: FieldShape,
  values: Record<string, CustomFieldScalar>
): boolean => {
  if (!field.condition) return true;
  const other = values[field.condition.fieldKey];
  return Array.isArray(other)
    ? other.includes(field.condition.equals)
    : String(other ?? '') === field.condition.equals;
};

/** Values of computed fields from the number values (11.06). */
export const computeFields = (
  fields: FieldShape[],
  values: Record<string, CustomFieldScalar>
): Record<string, number | null> => {
  const numbers: Record<string, number> = {};
  for (const [key, value] of Object.entries(values)) {
    if (typeof value === 'number') numbers[key] = value;
  }
  return Object.fromEntries(
    fields
      .filter(field => field.type === CustomFieldType.COMPUTED && field.formula)
      .map(field => [field.key, evaluateFormula(field.formula ?? '', numbers)])
  );
};
