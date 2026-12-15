'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import {
  SelectField,
  TextField,
  type SelectOption,
} from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';

import {
  LIFECYCLE_LABELS,
  SEGMENT_FIELD_LABELS,
  SEGMENT_TEXT as TEXT,
} from '../constants/automation-text';
import type { Segment, SegmentCondition, SegmentField } from '../hooks/types';

import { ConditionRows } from './ConditionRows';

interface SegmentFormProps {
  initial: Segment | null;
  users: SelectOption[];
  isSaving: boolean;
  error?: string;
  previewSize?: number;
  isPreviewing: boolean;
  onPreview: (conditions: SegmentCondition[]) => void;
  onSubmit: (input: { name: string; conditions: SegmentCondition[] }) => void;
}

const toOptions = (labels: Record<string, string>) =>
  Object.entries(labels).map(([value, label]) => ({ value, label }));
const FIELDS = toOptions(SEGMENT_FIELD_LABELS);
const STAGES = toOptions(LIFECYCLE_LABELS);
const DAY_FIELDS = new Set<SegmentField>([
  'no_purchase_days',
  'created_within_days',
]);

export function SegmentForm(props: SegmentFormProps) {
  const [name, setName] = useState(props.initial?.name ?? '');
  const [conditions, setConditions] = useState<SegmentCondition[]>(
    props.initial?.conditions ?? [{ field: 'city', value: '' }]
  );
  const update = (index: number, patch: Partial<SegmentCondition>) =>
    setConditions(rows =>
      rows.map((row, at) => (at === index ? { ...row, ...patch } : row))
    );
  const submit = (event: FormEvent) => {
    event.preventDefault();
    props.onSubmit({ name: name.trim(), conditions });
  };

  const valueControl = (row: SegmentCondition, index: number) => {
    const label = `${TEXT.VALUE} ${index + 1}`;
    const onChange = (value: string) => update(index, { value });
    if (row.field === 'lifecycle_stage' || row.field === 'owner') {
      return (
        <SelectField
          label={label}
          placeholder=""
          required
          options={row.field === 'owner' ? props.users : STAGES}
          value={row.value}
          onChange={event => onChange(event.target.value)}
        />
      );
    }
    return (
      <TextField
        label={label}
        required
        inputMode={DAY_FIELDS.has(row.field) ? 'numeric' : undefined}
        dir={DAY_FIELDS.has(row.field) ? 'ltr' : undefined}
        value={row.value}
        onChange={event => onChange(event.target.value)}
      />
    );
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <TextField
        label={TEXT.NAME}
        value={name}
        required
        onChange={event => setName(event.target.value)}
      />
      <ConditionRows<SegmentCondition>
        legend={TEXT.CONDITIONS}
        addLabel={TEXT.ADD_CONDITION}
        removeLabel={TEXT.REMOVE_CONDITION}
        rows={conditions}
        fieldLabel={TEXT.FIELD}
        fieldOptions={FIELDS}
        fieldOf={row => row.field}
        value={valueControl}
        newRow={() => ({ field: 'city', value: '' })}
        onFieldChange={(index, field) =>
          update(index, { field: field as SegmentField, value: '' })
        }
        onChange={setConditions}
      />
      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="secondary"
          isBusy={props.isPreviewing}
          disabled={conditions.length === 0}
          onClick={() => props.onPreview(conditions)}
        >
          {TEXT.PREVIEW}
        </Button>
        {props.previewSize === undefined ? null : (
          <span role="status" className="text-sm">
            {TEXT.PREVIEW_SIZE(props.previewSize)}
          </span>
        )}
      </div>
      <FormFooter
        label={TEXT.SAVE}
        isSaving={props.isSaving}
        error={props.error}
      />
    </form>
  );
}
