import { LeadScoreRule } from '../entity';
import { ScoreField, ScoreOperator } from '../enum';
import { RoutableLead } from '../interface';

const NUMBER_FIELDS = new Set([ScoreField.INTEREST_COUNT, ScoreField.BUDGET]);

const fieldValue = (
  lead: RoutableLead,
  field: ScoreField
): string | number | boolean | null => {
  const values: Record<ScoreField, string | number | boolean | null> = {
    [ScoreField.SOURCE]: lead.source,
    [ScoreField.CHANNEL]: lead.channel,
    [ScoreField.CAMPAIGN]: lead.campaignId,
    [ScoreField.CITY]: lead.city,
    [ScoreField.TOPIC]: lead.topic,
    [ScoreField.READINESS]: lead.readiness,
    [ScoreField.TIMEFRAME]: lead.timeframe,
    [ScoreField.QUALITY]: lead.quality,
    [ScoreField.HAS_NEED]: lead.hasNeed,
    [ScoreField.INTEREST_COUNT]: lead.interestCount,
    [ScoreField.BUDGET]: lead.budget,
  };
  return values[field];
};

/** Which operators make sense for a field. */
export const isValidScoreRule = (
  field: ScoreField,
  operator: ScoreOperator,
  value: string | null
): boolean => {
  if (operator === ScoreOperator.IS_SET) return true;
  if (!value?.trim()) return false;
  if (operator === ScoreOperator.AT_LEAST) {
    return NUMBER_FIELDS.has(field) && Number.isFinite(Number(value));
  }
  return !NUMBER_FIELDS.has(field) && field !== ScoreField.HAS_NEED;
};

const ruleHits = (rule: LeadScoreRule, lead: RoutableLead): boolean => {
  const actual = fieldValue(lead, rule.field);
  if (rule.operator === ScoreOperator.IS_SET) {
    return actual !== null && actual !== false && actual !== '' && actual !== 0;
  }
  if (actual === null) return false;
  if (rule.operator === ScoreOperator.AT_LEAST) {
    return Number(actual) >= Number(rule.value);
  }
  return String(actual).toLowerCase() === rule.value?.trim().toLowerCase();
};

/** Sum of the points of every active rule the lead meets (04.08). */
export const scoreLead = (rules: LeadScoreRule[], lead: RoutableLead): number =>
  rules
    .filter(rule => rule.isActive && ruleHits(rule, lead))
    .reduce((total, rule) => total + rule.points, 0);
