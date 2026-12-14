'use client';

import { useState, type FormEvent } from 'react';

import type { Lead, SaveLeadValues } from '../hooks/types';
import { Button } from '@/shared/components/base/Button';
import {
  SelectField,
  TextAreaField,
  TextField,
} from '@/shared/components/base/Field';

import {
  LEAD_DETAIL_TEXT,
  LEAD_QUALITY_LABELS,
  LEAD_READINESS_LABELS,
  LEAD_TIMEFRAME_LABELS,
} from '../constants/leads-text';
import {
  fromEditValues,
  toEditValues,
  type LeadEditValues,
} from '../utils/lead-form.utils';

const toOptions = (labels: Record<string, string>) =>
  Object.entries(labels).map(([value, label]) => ({ value, label }));

interface LeadEditFormProps {
  lead: Lead;
  isSaving: boolean;
  error?: string;
  onSubmit: (values: SaveLeadValues) => void;
}

export function LeadEditForm(props: LeadEditFormProps) {
  const [values, setValues] = useState<LeadEditValues>(() =>
    toEditValues(props.lead)
  );
  const set = (changes: Partial<LeadEditValues>) =>
    setValues(current => ({ ...current, ...changes }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    props.onSubmit(fromEditValues(values));
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <TextField
          label={LEAD_DETAIL_TEXT.TOPIC}
          value={values.topic}
          onChange={event => set({ topic: event.target.value })}
        />
        <TextField
          label={LEAD_DETAIL_TEXT.CITY}
          value={values.city}
          onChange={event => set({ city: event.target.value })}
        />
        <TextField
          label={LEAD_DETAIL_TEXT.BUDGET}
          type="number"
          min={0}
          inputMode="numeric"
          value={values.budgetTomans}
          onChange={event => set({ budgetTomans: event.target.value })}
        />
        <SelectField
          label={LEAD_DETAIL_TEXT.TIMEFRAME}
          options={toOptions(LEAD_TIMEFRAME_LABELS)}
          placeholder={LEAD_DETAIL_TEXT.NOT_SET}
          value={values.timeframe}
          onChange={event =>
            set({
              timeframe: event.target.value as LeadEditValues['timeframe'],
            })
          }
        />
        <SelectField
          label={LEAD_DETAIL_TEXT.READINESS}
          options={toOptions(LEAD_READINESS_LABELS)}
          placeholder={LEAD_DETAIL_TEXT.NOT_SET}
          value={values.readiness}
          onChange={event =>
            set({
              readiness: event.target.value as LeadEditValues['readiness'],
            })
          }
        />
        <SelectField
          label={LEAD_DETAIL_TEXT.QUALITY}
          options={toOptions(LEAD_QUALITY_LABELS)}
          value={values.quality}
          onChange={event =>
            set({ quality: event.target.value as LeadEditValues['quality'] })
          }
        />
        <TextField
          label={LEAD_DETAIL_TEXT.MANUAL_SCORE}
          type="number"
          min={-1000}
          max={1000}
          inputMode="numeric"
          hint={LEAD_DETAIL_TEXT.MANUAL_SCORE_HINT}
          value={values.manualScore}
          onChange={event => set({ manualScore: event.target.value })}
        />
      </div>
      <TextAreaField
        label={LEAD_DETAIL_TEXT.NEED}
        value={values.need}
        onChange={event => set({ need: event.target.value })}
      />
      <TextAreaField
        label={LEAD_DETAIL_TEXT.OBJECTIONS}
        hint={LEAD_DETAIL_TEXT.OBJECTIONS_HINT}
        value={values.objections}
        onChange={event => set({ objections: event.target.value })}
      />
      {props.error ? (
        <p role="alert" className="text-sm text-danger">
          {props.error}
        </p>
      ) : null}
      <div className="flex justify-end">
        <Button type="submit" isBusy={props.isSaving}>
          {LEAD_DETAIL_TEXT.SAVE}
        </Button>
      </div>
    </form>
  );
}
