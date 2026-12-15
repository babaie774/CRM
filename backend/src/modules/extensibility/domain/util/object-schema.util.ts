import { ObjectField, ObjectState } from '../entity';
import { ObjectFieldType } from '../enum';

type FieldValue = string | number | boolean | null;

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const isEmpty = (value: unknown): boolean =>
  value === undefined || value === null || value === '';

const fitsType = (field: ObjectField, value: unknown): boolean => {
  switch (field.type) {
    case ObjectFieldType.NUMBER:
      return typeof value === 'number' && Number.isFinite(value);
    case ObjectFieldType.BOOLEAN:
      return typeof value === 'boolean';
    case ObjectFieldType.DATE:
      return typeof value === 'string' && DATE_PATTERN.test(value);
    case ObjectFieldType.SELECT:
      return typeof value === 'string' && field.options.includes(value);
    case ObjectFieldType.CONTACT:
      return typeof value === 'string' && UUID_PATTERN.test(value);
    default:
      return typeof value === 'string';
  }
};

export interface DataCheck {
  data: Record<string, FieldValue>;
  /** Keys of fields that are missing or have a wrong value. */
  invalid: string[];
}

/** Keeps only known fields and lists the ones that are wrong (24.01). */
export const checkRecordData = (
  fields: ObjectField[],
  input: Record<string, unknown>
): DataCheck => {
  const data: Record<string, FieldValue> = {};
  const invalid: string[] = [];
  for (const field of fields) {
    const value = input[field.key];
    if (isEmpty(value)) {
      if (field.isRequired) invalid.push(field.key);
      continue;
    }
    if (!fitsType(field, value)) {
      invalid.push(field.key);
      continue;
    }
    data[field.key] = (
      typeof value === 'string' ? value.trim() : value
    ) as FieldValue;
  }
  return { data, invalid };
};

/** Whether a record may move from one state to another (24.01). */
export const canMoveState = (
  states: ObjectState[],
  from: string,
  to: string
): boolean =>
  from === to ||
  Boolean(states.find(state => state.key === from)?.next.includes(to));

/** A state list whose keys are unique and whose moves point at real states. */
export const statesAreValid = (
  states: ObjectState[],
  initial: string
): boolean => {
  const keys = new Set(states.map(state => state.key));
  return (
    keys.size === states.length &&
    keys.has(initial) &&
    states.every(state => state.next.every(next => keys.has(next)))
  );
};

export interface SchemaUse {
  /** Field keys that hold a value in at least one record. */
  usedFields: Set<string>;
  /** States at least one record is in. */
  usedStates: Set<string>;
}

/**
 * Changes that would break saved records: a used field removed or retyped,
 * select options removed while used, or a used state removed (24.05).
 * Returns the keys at fault; empty = compatible.
 */
export const breakingChanges = (
  before: { fields: ObjectField[]; states: ObjectState[] },
  after: { fields: ObjectField[]; states: ObjectState[] },
  use: SchemaUse
): string[] => {
  const problems: string[] = [];
  for (const old of before.fields) {
    if (!use.usedFields.has(old.key)) continue;
    const next = after.fields.find(field => field.key === old.key);
    if (!next || next.type !== old.type) {
      problems.push(old.key);
      continue;
    }
    const hasLostOption = old.options.some(
      option => !next.options.includes(option)
    );
    if (old.type === ObjectFieldType.SELECT && hasLostOption) {
      problems.push(old.key);
    }
  }
  for (const state of use.usedStates) {
    if (!after.states.some(item => item.key === state)) problems.push(state);
  }
  return problems;
};
