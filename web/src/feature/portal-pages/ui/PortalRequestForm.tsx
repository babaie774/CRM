'use client';

import type { FormEvent } from 'react';

import {
  SelectField,
  TextAreaField,
  TextField,
} from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import type { MutationState } from '@/shared/hooks/mutation-state';

import { PORTAL_PAGES_TEXT as TEXT } from '../constants/portal-pages-text';
import type { ObjectField, RecordValue } from '../hooks/types';

type RequestInput = {
  blockIndex: number;
  title: string;
  data: Record<string, RecordValue>;
};

/** A request form built from the record type's portal fields. */
export function PortalRequestForm({
  blockIndex,
  fields,
  request,
  isSent,
}: {
  blockIndex: number;
  fields: ObjectField[];
  request: MutationState<RequestInput>;
  isSent: boolean;
}) {
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const data: Record<string, RecordValue> = {};
    for (const field of fields) {
      const raw = values.get(field.key);
      if (field.type === 'boolean') {
        data[field.key] = raw === 'on';
        continue;
      }
      const text = typeof raw === 'string' ? raw.trim() : '';
      data[field.key] = !text
        ? null
        : field.type === 'number'
          ? Number(text)
          : text;
    }
    request.run(
      {
        blockIndex,
        title: String(values.get('title') ?? '').trim(),
        data,
      },
      () => form.reset()
    );
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <TextField name="title" label={TEXT.TITLE} required />
      {fields.map(field => {
        if (field.type === 'boolean')
          return (
            <label
              key={field.key}
              className="flex min-h-6 items-center gap-2 text-sm"
            >
              <input
                type="checkbox"
                name={field.key}
                className="size-6 shrink-0 focus-visible:outline-2 focus-visible:outline-accent"
              />
              {field.label}
            </label>
          );
        if (field.type === 'select')
          return (
            <SelectField
              key={field.key}
              name={field.key}
              label={field.label}
              required={field.isRequired}
              placeholder={TEXT.CHOOSE}
              options={field.options.map(option => ({
                value: option,
                label: option,
              }))}
            />
          );
        if (field.type === 'text')
          return (
            <TextAreaField
              key={field.key}
              name={field.key}
              label={field.label}
              required={field.isRequired}
            />
          );
        return (
          <TextField
            key={field.key}
            name={field.key}
            label={field.label}
            required={field.isRequired}
            type={field.type === 'number' ? 'number' : 'date'}
          />
        );
      })}
      {isSent ? (
        <p role="status" className="text-sm text-good">
          {TEXT.SENT}
        </p>
      ) : null}
      <FormFooter
        label={TEXT.SEND}
        isSaving={request.isBusy}
        error={request.error}
      />
    </form>
  );
}
