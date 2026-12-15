'use client';

import {
  CheckboxField,
  SelectField,
  type SelectOption,
} from '@/shared/components/base/Field';

import {
  BUILDER_TEXT as TEXT,
  MEASURE_LABELS,
  SOURCE_LABELS,
} from '../constants/report-builder-text';
import { fieldLabel } from '../hooks/useReportBuilder';
import type { ReportFormState } from '../hooks/useReportForm';
import type {
  ReportMeasure,
  ReportSource,
  ReportSourceInfo,
} from '../hooks/types';

import { FilterEditor } from './FilterEditor';

/** Source, columns, conditions and grouping of a report. */
export function ShapeFields({
  form,
  sources,
  users,
}: {
  form: ReportFormState;
  sources: ReportSourceInfo[];
  users: SelectOption[];
}) {
  const { values } = form;
  const fieldOptions = form.fields.map(field => ({
    value: field.key,
    label: fieldLabel(field.key),
  }));
  return (
    <div className="flex flex-col gap-3">
      <SelectField
        label={TEXT.SOURCE}
        options={sources.map(item => ({
          value: item.key,
          label: SOURCE_LABELS[item.key],
        }))}
        value={values.source}
        onChange={event => form.setSource(event.target.value as ReportSource)}
      />
      <div className="grid gap-3 sm:grid-cols-3">
        <SelectField
          label={TEXT.GROUP_BY}
          options={fieldOptions}
          placeholder={TEXT.NO_GROUP}
          value={values.groupBy ?? ''}
          onChange={event => form.setGroupBy(event.target.value)}
        />
        {values.groupBy ? (
          <SelectField
            label={TEXT.MEASURE}
            options={Object.entries(MEASURE_LABELS).map(([value, label]) => ({
              value,
              label,
            }))}
            value={values.measure}
            onChange={event =>
              form.setMeasure(event.target.value as ReportMeasure)
            }
          />
        ) : null}
        {values.groupBy && values.measure !== 'count' ? (
          <SelectField
            label={TEXT.MEASURE_FIELD}
            options={form.numericFields.map(field => ({
              value: field.key,
              label: fieldLabel(field.key),
            }))}
            value={values.measureField ?? ''}
            onChange={event => form.setMeasureField(event.target.value)}
          />
        ) : null}
      </div>
      {values.groupBy ? null : (
        <fieldset className="flex flex-col gap-1 rounded-md border border-line p-3">
          <legend className="px-1 text-sm font-bold">{TEXT.COLUMNS}</legend>
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            {form.fields.map(field => (
              <CheckboxField
                key={field.key}
                label={fieldLabel(field.key)}
                checked={values.columns.includes(field.key)}
                onChange={() => form.toggleColumn(field.key)}
              />
            ))}
          </div>
        </fieldset>
      )}
      <FilterEditor
        fields={form.fields}
        filters={values.filters}
        users={users}
        onChange={form.setFilters}
      />
    </div>
  );
}
