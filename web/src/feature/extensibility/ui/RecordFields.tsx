'use client';

import { SelectField, TextField } from '@/shared/components/base/Field';

import { EXT_TEXT as TEXT } from '../constants/ext-text';
import type { ObjectField, RecordValue } from '../hooks/types';

import { ContactPicker } from './ContactPicker';

const toText = (value: RecordValue | undefined): string =>
  value === null || value === undefined ? '' : String(value);

/** One input per field, named field:<key> so the form can read them back. */
export function RecordFields({
  fields,
  values,
}: {
  fields: ObjectField[];
  values: Record<string, RecordValue>;
}) {
  return (
    <>
      {fields.map(field => {
        const name = `field:${field.key}`;
        const value = values[field.key];
        if (field.type === 'boolean')
          return (
            <label
              key={field.key}
              className="flex min-h-6 items-center gap-2 text-sm"
            >
              <input
                type="checkbox"
                name={name}
                defaultChecked={value === true}
                className="size-6 shrink-0 focus-visible:outline-2 focus-visible:outline-accent"
              />
              {field.label}
            </label>
          );
        if (field.type === 'contact')
          return (
            <ContactPicker
              key={field.key}
              name={name}
              label={field.label}
              id={typeof value === 'string' ? value : null}
              idLabel={null}
            />
          );
        if (field.type === 'select')
          return (
            <SelectField
              key={field.key}
              name={name}
              label={field.label}
              required={field.isRequired}
              placeholder={TEXT.CHOOSE}
              defaultValue={toText(value)}
              options={field.options.map(option => ({
                value: option,
                label: option,
              }))}
            />
          );
        return (
          <TextField
            key={field.key}
            name={name}
            label={field.label}
            required={field.isRequired}
            type={
              field.type === 'number'
                ? 'number'
                : field.type === 'date'
                  ? 'date'
                  : 'text'
            }
            defaultValue={
              field.type === 'date' ? toText(value).slice(0, 10) : toText(value)
            }
          />
        );
      })}
    </>
  );
}
