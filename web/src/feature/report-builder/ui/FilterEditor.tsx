'use client';

import { Button } from '@/shared/components/base/Button';
import {
  SelectField,
  TextField,
  type SelectOption,
} from '@/shared/components/base/Field';

import {
  BUILDER_TEXT as TEXT,
  OP_LABELS,
  VALUELESS_OPS,
} from '../constants/report-builder-text';
import { fieldLabel } from '../hooks/useReportBuilder';
import type { BuilderFilter, FilterOp, SourceField } from '../hooks/types';

const INPUT_TYPES: Partial<Record<SourceField['kind'], string>> = {
  number: 'number',
  money: 'number',
  date: 'date',
};

function ValueInput({
  field,
  filter,
  users,
  onChange,
}: {
  field: SourceField;
  filter: BuilderFilter;
  users: SelectOption[];
  onChange: (value: string) => void;
}) {
  const value = filter.value ?? '';
  if (filter.op === 'last_days') {
    return (
      <TextField
        label={TEXT.VALUE}
        hint={TEXT.DAYS_HINT}
        type="number"
        min={1}
        required
        value={value}
        onChange={event => onChange(event.target.value)}
      />
    );
  }
  if (field.kind === 'bool') {
    return (
      <SelectField
        label={TEXT.VALUE}
        options={[
          { value: 'true', label: TEXT.YES },
          { value: 'false', label: TEXT.NO },
        ]}
        value={value || 'true'}
        onChange={event => onChange(event.target.value)}
      />
    );
  }
  if (field.kind === 'user') {
    return (
      <SelectField
        label={TEXT.VALUE}
        options={users}
        placeholder={TEXT.NONE}
        required
        value={value}
        onChange={event => onChange(event.target.value)}
      />
    );
  }
  return (
    <TextField
      label={TEXT.VALUE}
      type={INPUT_TYPES[field.kind] ?? 'text'}
      dir={field.kind === 'text' || field.kind === 'tags' ? undefined : 'ltr'}
      required
      value={value}
      onChange={event => onChange(event.target.value)}
    />
  );
}

/** The conditions of a report or a metric. */
export function FilterEditor({
  fields,
  filters,
  users,
  onChange,
}: {
  fields: SourceField[];
  filters: BuilderFilter[];
  users: SelectOption[];
  onChange: (filters: BuilderFilter[]) => void;
}) {
  const update = (index: number, change: Partial<BuilderFilter>) =>
    onChange(
      filters.map((filter, at) =>
        at === index ? { ...filter, ...change } : filter
      )
    );
  const first = fields[0];

  return (
    <fieldset className="flex flex-col gap-2 rounded-md border border-line p-3">
      <legend className="px-1 text-sm font-bold">{TEXT.FILTERS}</legend>
      {filters.map((filter, index) => {
        const field = fields.find(item => item.key === filter.field) ?? first;
        if (!field) return null;
        return (
          <div
            key={`${index}-${filter.field}`}
            className="grid grid-cols-1 items-end gap-2 border-b border-line pb-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto]"
          >
            <SelectField
              label={TEXT.FIELD}
              options={fields.map(item => ({
                value: item.key,
                label: fieldLabel(item.key),
              }))}
              value={field.key}
              onChange={event => {
                const next = fields.find(
                  item => item.key === event.target.value
                );
                update(index, {
                  field: event.target.value,
                  op: next?.ops[0] ?? 'eq',
                  value: null,
                });
              }}
            />
            <SelectField
              label={TEXT.OP}
              options={field.ops.map(op => ({
                value: op,
                label: OP_LABELS[op],
              }))}
              value={filter.op}
              onChange={event =>
                update(index, {
                  op: event.target.value as FilterOp,
                  value: null,
                })
              }
            />
            {VALUELESS_OPS.includes(filter.op) ? (
              <span />
            ) : (
              <ValueInput
                field={field}
                filter={filter}
                users={users}
                onChange={value => update(index, { value })}
              />
            )}
            <Button
              variant="ghost"
              onClick={() => onChange(filters.filter((_, at) => at !== index))}
            >
              {TEXT.REMOVE}
            </Button>
          </div>
        );
      })}
      {first ? (
        <div>
          <Button
            variant="secondary"
            onClick={() =>
              onChange([
                ...filters,
                { field: first.key, op: first.ops[0] ?? 'eq', value: null },
              ])
            }
          >
            {TEXT.ADD_FILTER}
          </Button>
        </div>
      ) : null}
    </fieldset>
  );
}
