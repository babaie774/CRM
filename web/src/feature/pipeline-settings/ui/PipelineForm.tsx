'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { CheckboxField, TextField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';

import {
  PIPELINE_SETTINGS_TEXT as TEXT,
  REQUIRED_FIELD_LABELS,
} from '../constants/pipeline-settings-text';
import type {
  DealRequiredField,
  Pipeline,
  SavePipelineInput,
  SaveStageInput,
} from '../hooks/types';

interface PipelineFormProps {
  initial: Pipeline | null;
  isSaving: boolean;
  error?: string;
  onSubmit: (input: SavePipelineInput) => void;
}

const NEW_STAGE: SaveStageInput = {
  name: '',
  probability: 0,
  staleDays: null,
  requiredFields: [],
};

const FIELDS = Object.keys(REQUIRED_FIELD_LABELS) as DealRequiredField[];
const digits = (value: string) => value.replace(/\D/g, '');

export function PipelineForm(props: PipelineFormProps) {
  const [name, setName] = useState(props.initial?.name ?? '');
  const [isDefault, setIsDefault] = useState(props.initial?.isDefault ?? false);
  const [stages, setStages] = useState<SaveStageInput[]>(
    props.initial?.stages.map(stage => ({
      id: stage.id,
      name: stage.name,
      probability: stage.probability,
      staleDays: stage.staleDays,
      requiredFields: stage.requiredFields,
    })) ?? [{ ...NEW_STAGE }]
  );

  const update = (index: number, patch: Partial<SaveStageInput>) =>
    setStages(rows =>
      rows.map((row, at) => (at === index ? { ...row, ...patch } : row))
    );
  const moveUp = (index: number) =>
    setStages(rows => {
      const next = [...rows];
      [next[index - 1], next[index]] = [next[index], next[index - 1]];
      return next;
    });
  const toggleField = (index: number, field: DealRequiredField) => {
    const current = stages[index].requiredFields;
    update(index, {
      requiredFields: current.includes(field)
        ? current.filter(item => item !== field)
        : [...current, field],
    });
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    props.onSubmit({ name: name.trim(), isDefault, stages });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <TextField
        label={TEXT.NAME}
        value={name}
        required
        onChange={event => setName(event.target.value)}
      />
      <CheckboxField
        label={TEXT.IS_DEFAULT}
        checked={isDefault}
        onChange={setIsDefault}
      />
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 text-sm font-bold">{TEXT.STAGES}</legend>
        {stages.map((stage, index) => (
          <div
            key={stage.id ?? `new-${index}`}
            className="flex flex-col gap-3 rounded-lg border border-line p-3"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <TextField
                label={`${TEXT.STAGE_NAME} ${index + 1}`}
                value={stage.name}
                required
                onChange={event => update(index, { name: event.target.value })}
              />
              <TextField
                label={TEXT.PROBABILITY}
                inputMode="numeric"
                dir="ltr"
                value={String(stage.probability)}
                onChange={event =>
                  update(index, {
                    probability: Number(digits(event.target.value)) || 0,
                  })
                }
              />
              <TextField
                label={TEXT.STALE_DAYS}
                inputMode="numeric"
                dir="ltr"
                hint={TEXT.STALE_HINT}
                value={stage.staleDays === null ? '' : String(stage.staleDays)}
                onChange={event => {
                  const value = digits(event.target.value);
                  update(index, { staleDays: value ? Number(value) : null });
                }}
              />
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1">
              <span className="w-full text-xs text-muted">{TEXT.REQUIRED}</span>
              {FIELDS.map(field => (
                <CheckboxField
                  key={field}
                  label={REQUIRED_FIELD_LABELS[field]}
                  checked={stage.requiredFields.includes(field)}
                  onChange={() => toggleField(index, field)}
                />
              ))}
            </div>
            <div className="flex justify-end gap-2">
              {index > 0 ? (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => moveUp(index)}
                >
                  {TEXT.MOVE_UP}
                </Button>
              ) : null}
              {stages.length > 1 ? (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() =>
                    setStages(rows => rows.filter((_, at) => at !== index))
                  }
                >
                  {TEXT.REMOVE_STAGE}
                </Button>
              ) : null}
            </div>
          </div>
        ))}
        <div>
          <Button
            type="button"
            variant="secondary"
            onClick={() => setStages(rows => [...rows, { ...NEW_STAGE }])}
          >
            {TEXT.ADD_STAGE}
          </Button>
        </div>
      </fieldset>
      <FormFooter
        label={TEXT.SAVE}
        isSaving={props.isSaving}
        error={props.error}
      />
    </form>
  );
}
