'use client';

import { useId } from 'react';

import type { CustomField } from '../hooks/types';
import { SelectField, TextField } from '@/shared/components/base/Field';

import { CUSTOM_FIELDS_TEXT } from '../constants/custom-fields-text';
import type { DraftValue } from '../utils/field-values';

interface CustomFieldInputProps {
  field: CustomField;
  value: DraftValue;
  onChange: (value: DraftValue) => void;
}

const INPUT_TYPES: Partial<Record<CustomField['type'], string>> = {
  number: 'number',
  date: 'date',
  datetime: 'datetime-local',
};

export function CustomFieldInput({
  field,
  value,
  onChange,
}: CustomFieldInputProps) {
  const id = useId();
  const hint = field.helpText ?? undefined;

  if (field.type === 'boolean') {
    return (
      <label className="flex min-h-9 items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={value === true}
          onChange={event => onChange(event.target.checked)}
          className="size-6 focus-visible:outline-2 focus-visible:outline-accent"
        />
        {field.label}
      </label>
    );
  }
  if (field.type === 'select') {
    return (
      <SelectField
        label={field.label}
        options={field.options.map(option => ({
          value: option,
          label: option,
        }))}
        placeholder={CUSTOM_FIELDS_TEXT.EMPTY_VALUE}
        value={String(value)}
        required={field.isRequired}
        onChange={event => onChange(event.target.value)}
      />
    );
  }
  if (field.type === 'multi_select') {
    const chosen = Array.isArray(value) ? value : [];
    return (
      <fieldset className="flex flex-col gap-1">
        <legend className="text-sm font-bold">{field.label}</legend>
        <div className="flex flex-wrap gap-x-4">
          {field.options.map(option => (
            <label
              key={option}
              className="flex min-h-6 items-center gap-2 text-sm"
            >
              <input
                type="checkbox"
                checked={chosen.includes(option)}
                onChange={event =>
                  onChange(
                    event.target.checked
                      ? [...chosen, option]
                      : chosen.filter(item => item !== option)
                  )
                }
                className="size-6 focus-visible:outline-2 focus-visible:outline-accent"
              />
              {option}
            </label>
          ))}
        </div>
      </fieldset>
    );
  }
  if (field.type === 'long_text') {
    return (
      <div className="flex flex-col gap-1">
        <label htmlFor={id} className="text-sm font-bold">
          {field.label}
        </label>
        <textarea
          id={id}
          value={String(value)}
          required={field.isRequired}
          rows={3}
          onChange={event => onChange(event.target.value)}
          className="w-full rounded-md border border-line bg-surface px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-accent"
        />
      </div>
    );
  }
  return (
    <TextField
      label={field.label}
      type={INPUT_TYPES[field.type] ?? 'text'}
      value={String(value)}
      hint={hint}
      required={field.isRequired}
      dir={field.type === 'number' ? 'ltr' : undefined}
      onChange={event => onChange(event.target.value)}
    />
  );
}
