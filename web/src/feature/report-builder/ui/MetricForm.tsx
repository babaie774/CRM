'use client';

import { useState, type FormEvent } from 'react';

import {
  SelectField,
  TextAreaField,
  TextField,
} from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';

import {
  BUILDER_TEXT as TEXT,
  MEASURE_LABELS,
  NUMERIC_KINDS,
  SOURCE_LABELS,
} from '../constants/report-builder-text';
import { fieldLabel, type MetricsPageState } from '../hooks/useReportBuilder';
import type {
  MetricDefinition,
  MetricInput,
  ReportMeasure,
  ReportSource,
} from '../hooks/types';

import { FilterEditor } from './FilterEditor';

export function MetricForm({
  metric,
  state,
  onDone,
}: {
  metric: MetricDefinition | null;
  state: MetricsPageState;
  onDone: () => void;
}) {
  const [values, setValues] = useState<MetricInput>(
    metric ?? {
      name: '',
      description: null,
      source: state.sources[0]?.key ?? 'activities',
      filters: [],
      measure: 'count',
      measureField: null,
      dateField: 'createdAt',
    }
  );
  const set = (change: Partial<MetricInput>) =>
    setValues(current => ({ ...current, ...change }));
  const fields =
    state.sources.find(source => source.key === values.source)?.fields ?? [];
  const options = (kinds: string[]) =>
    fields
      .filter(field => kinds.includes(field.kind))
      .map(field => ({ value: field.key, label: fieldLabel(field.key) }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    state.save.run(
      {
        id: metric?.id ?? null,
        body: {
          ...values,
          name: values.name.trim(),
          measureField: values.measure === 'count' ? null : values.measureField,
        },
      },
      onDone
    );
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <TextField
          label={TEXT.NAME}
          required
          value={values.name}
          onChange={event => set({ name: event.target.value })}
        />
        <SelectField
          label={TEXT.SOURCE}
          options={state.sources.map(source => ({
            value: source.key,
            label: SOURCE_LABELS[source.key],
          }))}
          value={values.source}
          onChange={event =>
            set({
              source: event.target.value as ReportSource,
              filters: [],
              measureField: null,
              dateField: 'createdAt',
            })
          }
        />
        <SelectField
          label={TEXT.MEASURE}
          options={Object.entries(MEASURE_LABELS).map(([value, label]) => ({
            value,
            label,
          }))}
          value={values.measure}
          onChange={event =>
            set({ measure: event.target.value as ReportMeasure })
          }
        />
        {values.measure === 'count' ? null : (
          <SelectField
            label={TEXT.MEASURE_FIELD}
            options={options(NUMERIC_KINDS)}
            placeholder={TEXT.NONE}
            required
            value={values.measureField ?? ''}
            onChange={event =>
              set({ measureField: event.target.value || null })
            }
          />
        )}
        <SelectField
          label={TEXT.DATE_FIELD}
          options={options(['date'])}
          placeholder={TEXT.NONE}
          value={values.dateField ?? ''}
          onChange={event => set({ dateField: event.target.value || null })}
        />
      </div>
      <TextAreaField
        label={TEXT.DESCRIPTION}
        rows={2}
        value={values.description ?? ''}
        onChange={event => set({ description: event.target.value || null })}
      />
      <FilterEditor
        fields={fields}
        filters={values.filters}
        users={state.users}
        onChange={filters => set({ filters })}
      />
      <FormFooter
        label={TEXT.SAVE}
        isSaving={state.save.isBusy}
        error={state.save.error}
      />
    </form>
  );
}
