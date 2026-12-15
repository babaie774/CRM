import type { ScoreField, ScoreOperator } from '../hooks/types';
import type { SelectOption } from '@/shared/components/base/Field';
import {
  LEAD_CHANNEL_LABELS,
  LEAD_QUALITY_LABELS,
  LEAD_READINESS_LABELS,
  LEAD_TIMEFRAME_LABELS,
} from '@/shared/constants/lead-labels';

const NUMBER_FIELDS: ScoreField[] = ['interest_count', 'budget'];

const toOptions = (labels: Record<string, string>): SelectOption[] =>
  Object.entries(labels).map(([value, label]) => ({ value, label }));

const ENUM_OPTIONS: Partial<Record<ScoreField, SelectOption[]>> = {
  channel: toOptions(LEAD_CHANNEL_LABELS),
  quality: toOptions(LEAD_QUALITY_LABELS),
  readiness: toOptions(LEAD_READINESS_LABELS),
  timeframe: toOptions(LEAD_TIMEFRAME_LABELS),
};

/** The operators the backend accepts for a field (isValidScoreRule). */
export const operatorsFor = (field: ScoreField): ScoreOperator[] => {
  if (field === 'has_need') return ['is_set'];
  if (NUMBER_FIELDS.includes(field)) return ['at_least', 'is_set'];
  return ['equals', 'is_set'];
};

export const isNumberField = (field: ScoreField): boolean =>
  NUMBER_FIELDS.includes(field);

/** A fixed list of values for a field, or null when the value is free text. */
export const valueOptionsFor = (
  field: ScoreField,
  campaigns: SelectOption[]
): SelectOption[] | null =>
  field === 'campaign' ? campaigns : (ENUM_OPTIONS[field] ?? null);

/** The value as people read it: an option's label, else the raw text. */
export const valueLabel = (
  field: ScoreField,
  value: string | null,
  campaigns: SelectOption[]
): string => {
  if (value === null) return '';
  const options = valueOptionsFor(field, campaigns);
  return options?.find(option => option.value === value)?.label ?? value;
};
