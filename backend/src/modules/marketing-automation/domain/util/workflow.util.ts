import { MS_IN_HOUR } from '../constant';
import { ConditionOperator, MessageVariant } from '../enum';
import {
  RuleCondition,
  SnapshotValue,
} from '../interface/marketing-automation.types';

export interface ConditionResult {
  field: string;
  operator: ConditionOperator;
  expected: string | null;
  actual: SnapshotValue;
  passed: boolean;
}

const isEmpty = (value: SnapshotValue): boolean =>
  value === null ||
  value === '' ||
  value === false ||
  (Array.isArray(value) && value.length === 0);

const same = (a: string, b: string): boolean =>
  a.trim().toLowerCase() === b.trim().toLowerCase();

/** One condition against a record value; text compares ignore case. */
export const conditionHolds = (
  operator: ConditionOperator,
  actual: SnapshotValue,
  expected: string | null
): boolean => {
  if (operator === ConditionOperator.IS_SET) return !isEmpty(actual);
  if (operator === ConditionOperator.IS_EMPTY) return isEmpty(actual);
  if (actual === null || expected === null) {
    return operator === ConditionOperator.NOT_EQUALS && actual !== null;
  }
  if (operator === ConditionOperator.AT_LEAST) {
    return Number(actual) >= Number(expected);
  }
  if (operator === ConditionOperator.AT_MOST) {
    return Number(actual) <= Number(expected);
  }
  const values = Array.isArray(actual) ? actual : [String(actual)];
  if (operator === ConditionOperator.CONTAINS) {
    return values.some(value =>
      value.toLowerCase().includes(expected.trim().toLowerCase())
    );
  }
  const isEqual = values.some(value => same(value, expected));
  return operator === ConditionOperator.EQUALS ? isEqual : !isEqual;
};

/** Every condition must hold; an empty list always holds. */
export const testConditions = (
  conditions: RuleCondition[],
  fields: Record<string, SnapshotValue>
): { passed: boolean; results: ConditionResult[] } => {
  const results = conditions.map(condition => {
    const actual = fields[condition.field] ?? null;
    return {
      field: condition.field,
      operator: condition.operator,
      expected: condition.value,
      actual,
      passed: conditionHolds(condition.operator, actual, condition.value),
    };
  });
  return { passed: results.every(result => result.passed), results };
};

export const hoursFrom = (from: Date, hours: number): Date =>
  new Date(from.getTime() + hours * MS_IN_HOUR);

/**
 * The first share of a shuffled list gets variant B (08.10); the caller
 * shuffles, so this only splits.
 */
export const variantFor = (
  index: number,
  total: number,
  variantPercent: number
): MessageVariant =>
  index < Math.round((total * variantPercent) / 100)
    ? MessageVariant.B
    : MessageVariant.A;
