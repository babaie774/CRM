'use client';

import type { ReactNode } from 'react';

import { Button } from '@/shared/components/base/Button';
import { SelectField, type SelectOption } from '@/shared/components/base/Field';

interface ConditionRowsProps<T> {
  legend: string;
  emptyText?: string;
  addLabel: string;
  removeLabel: string;
  rows: T[];
  fieldLabel: string;
  fieldOptions: SelectOption[];
  fieldOf: (row: T) => string;
  /** Extra controls between the field and the value, such as an operator. */
  middle?: (row: T, index: number) => ReactNode;
  value: (row: T, index: number) => ReactNode;
  newRow: () => T;
  onFieldChange: (index: number, field: string) => void;
  onChange: (rows: T[]) => void;
}

/** Condition rows shared by workflows and smart groups. */
export function ConditionRows<T>(props: ConditionRowsProps<T>) {
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-2 text-sm font-bold">{props.legend}</legend>
      {props.rows.length === 0 && props.emptyText ? (
        <p className="text-sm text-muted">{props.emptyText}</p>
      ) : null}
      {props.rows.map((row, index) => (
        <div
          key={index}
          className="grid grid-cols-1 items-end gap-3 rounded-lg border border-line p-3 sm:grid-cols-4"
        >
          <SelectField
            label={`${props.fieldLabel} ${index + 1}`}
            options={props.fieldOptions}
            value={props.fieldOf(row)}
            onChange={event => props.onFieldChange(index, event.target.value)}
          />
          {props.middle?.(row, index)}
          {props.value(row, index)}
          <Button
            variant="secondary"
            onClick={() =>
              props.onChange(props.rows.filter((_, at) => at !== index))
            }
          >
            {props.removeLabel}
          </Button>
        </div>
      ))}
      <div>
        <Button
          variant="secondary"
          onClick={() => props.onChange([...props.rows, props.newRow()])}
        >
          {props.addLabel}
        </Button>
      </div>
    </fieldset>
  );
}
