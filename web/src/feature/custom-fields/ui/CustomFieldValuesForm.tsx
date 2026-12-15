'use client';

import { useState, type FormEvent } from 'react';

import type { CustomField, CustomFieldScalar } from '../hooks/types';
import { Button } from '@/shared/components/base/Button';

import { CUSTOM_FIELDS_TEXT } from '../constants/custom-fields-text';
import {
  fromDraft,
  isFieldShown,
  toDraft,
  type DraftValue,
} from '../utils/field-values';

import { CustomFieldInput } from './CustomFieldInput';

interface CustomFieldValuesFormProps {
  fields: CustomField[];
  values: Record<string, CustomFieldScalar>;
  isSaving: boolean;
  error?: string;
  onSave: (values: Record<string, CustomFieldScalar>) => void;
}

export function CustomFieldValuesForm({
  fields,
  values,
  isSaving,
  error,
  onSave,
}: CustomFieldValuesFormProps) {
  const editable = fields.filter(
    field => field.type !== 'computed' && !field.isArchived
  );
  const [draft, setDraft] = useState<Record<string, DraftValue>>(() =>
    Object.fromEntries(
      editable.map(field => [field.key, toDraft(field, values[field.key])])
    )
  );

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSave(
      Object.fromEntries(
        editable.map(field => [field.key, fromDraft(field, draft[field.key])])
      )
    );
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      {editable
        .filter(field => isFieldShown(field, draft))
        .map(field => (
          <CustomFieldInput
            key={field.id}
            field={field}
            value={draft[field.key]}
            onChange={value =>
              setDraft(current => ({ ...current, [field.key]: value }))
            }
          />
        ))}
      {error ? (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : null}
      <div className="flex justify-end">
        <Button type="submit" isBusy={isSaving}>
          {CUSTOM_FIELDS_TEXT.SAVE}
        </Button>
      </div>
    </form>
  );
}
