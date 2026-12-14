'use client';

import { useState, type FormEvent } from 'react';

import type {
  SaveScoreRuleInput,
  ScoreField,
  ScoreOperator,
  ScoreRule,
} from '../hooks/types';
import { Button } from '@/shared/components/base/Button';
import {
  CheckboxField,
  SelectField,
  TextField,
  type SelectOption,
} from '@/shared/components/base/Field';

import {
  ROUTING_TEXT,
  SCORE_FIELD_LABELS,
  SCORE_OPERATOR_LABELS,
} from '../constants/lead-routing-text';
import {
  isNumberField,
  operatorsFor,
  valueOptionsFor,
} from '../utils/score-rule.utils';

interface ScoreRuleFormProps {
  rule: ScoreRule | null;
  campaignOptions: SelectOption[];
  isSaving: boolean;
  error?: string;
  onSubmit: (input: SaveScoreRuleInput & { id?: string }) => void;
}

const FIELD_OPTIONS = Object.entries(SCORE_FIELD_LABELS).map(
  ([value, label]) => ({ value, label })
);

const EMPTY_SCORE: SaveScoreRuleInput = {
  field: 'source',
  operator: 'equals',
  value: '',
  points: 10,
  isActive: true,
};

const SIGNED_INTEGER = /^-?\d*$/;

export function ScoreRuleForm(props: ScoreRuleFormProps) {
  const [rule, setRule] = useState<SaveScoreRuleInput>(
    props.rule ?? EMPTY_SCORE
  );
  const [points, setPoints] = useState(String(rule.points));
  const operators = operatorsFor(rule.field);
  const valueOptions = valueOptionsFor(rule.field, props.campaignOptions);
  const needsValue = rule.operator !== 'is_set';

  const setField = (field: ScoreField) => {
    const allowed = operatorsFor(field);
    setRule(current => ({
      ...current,
      field,
      operator: allowed.includes(current.operator)
        ? current.operator
        : allowed[0],
      value: '',
    }));
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    props.onSubmit({
      ...rule,
      id: props.rule?.id,
      value: needsValue ? (rule.value ?? '').trim() : null,
      points: Number(points),
    });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <SelectField
          label={ROUTING_TEXT.FIELD}
          options={FIELD_OPTIONS}
          value={rule.field}
          onChange={event => setField(event.target.value as ScoreField)}
        />
        <SelectField
          label={ROUTING_TEXT.OPERATOR}
          options={operators.map(operator => ({
            value: operator,
            label: SCORE_OPERATOR_LABELS[operator],
          }))}
          value={rule.operator}
          onChange={event =>
            setRule(current => ({
              ...current,
              operator: event.target.value as ScoreOperator,
            }))
          }
        />
        {needsValue && valueOptions ? (
          <SelectField
            label={ROUTING_TEXT.VALUE}
            options={valueOptions}
            placeholder=""
            required
            value={rule.value ?? ''}
            onChange={event =>
              setRule(current => ({ ...current, value: event.target.value }))
            }
          />
        ) : null}
        {needsValue && !valueOptions ? (
          <TextField
            label={ROUTING_TEXT.VALUE}
            required
            inputMode={isNumberField(rule.field) ? 'numeric' : undefined}
            dir={isNumberField(rule.field) ? 'ltr' : undefined}
            value={rule.value ?? ''}
            onChange={event =>
              setRule(current => ({ ...current, value: event.target.value }))
            }
          />
        ) : null}
        <TextField
          label={ROUTING_TEXT.POINTS}
          required
          inputMode="numeric"
          dir="ltr"
          value={points}
          onChange={event =>
            SIGNED_INTEGER.test(event.target.value) &&
            setPoints(event.target.value)
          }
        />
      </div>
      <CheckboxField
        label={ROUTING_TEXT.ACTIVE}
        checked={rule.isActive}
        onChange={isActive => setRule(current => ({ ...current, isActive }))}
      />
      {props.error ? (
        <p role="alert" className="text-sm text-danger">
          {props.error}
        </p>
      ) : null}
      <div className="flex justify-end">
        <Button type="submit" isBusy={props.isSaving}>
          {ROUTING_TEXT.SAVE}
        </Button>
      </div>
    </form>
  );
}
