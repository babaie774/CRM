'use client';

import { useState, type FormEvent } from 'react';

import {
  CheckboxField,
  SelectField,
  TextField,
} from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';

import {
  CALL_BANK_TEXT as TEXT,
  KIND_HINTS,
  KIND_LABELS,
} from '../constants/call-bank-text';
import type { CallList, CallListKind, SaveCallListInput } from '../hooks/types';

import { Note } from './call-bank-ui';
import { CodesEditor, FieldsEditor } from './ListEditors';
import { initialValues, toInput, type ListFormValues } from './list-form-model';

interface CallListFormProps {
  initial?: CallList;
  isSaving: boolean;
  error?: string;
  onSubmit: (input: SaveCallListInput) => void;
}

const KINDS = Object.keys(KIND_LABELS) as CallListKind[];

/** A list's name, kind, lock time, fields and result codes (27.01, 27.02, 27.12). */
export function CallListForm({
  initial,
  isSaving,
  error,
  onSubmit,
}: CallListFormProps) {
  const [values, setValues] = useState<ListFormValues>(() =>
    initialValues(initial)
  );
  const patch = (changes: Partial<ListFormValues>) =>
    setValues(current => ({ ...current, ...changes }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit(toInput(values, !initial));
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <TextField
          label={TEXT.LIST_NAME}
          value={values.name}
          required
          maxLength={120}
          onChange={event => patch({ name: event.target.value })}
        />
        <TextField
          label={TEXT.LOCK_MINUTES}
          type="number"
          min={1}
          max={120}
          value={values.lockMinutes}
          onChange={event => patch({ lockMinutes: event.target.value })}
        />
      </div>
      <SelectField
        label={TEXT.KIND}
        options={KINDS.map(kind => ({ value: kind, label: KIND_LABELS[kind] }))}
        value={values.kind}
        onChange={event => patch({ kind: event.target.value as CallListKind })}
      />
      <p className="text-xs text-muted">{KIND_HINTS[values.kind]}</p>
      <CheckboxField
        label={TEXT.ASSIGN_TO_CALLER}
        checked={values.isAssignToCaller}
        onChange={checked => patch({ isAssignToCaller: checked })}
      />
      {initial ? (
        <CheckboxField
          label={TEXT.ARCHIVED}
          checked={values.isArchived}
          onChange={checked => patch({ isArchived: checked })}
        />
      ) : null}
      <FieldsEditor
        fields={values.fields}
        onChange={fields => patch({ fields })}
      />
      {initial ? (
        <CodesEditor
          codes={values.codes}
          onChange={codes => patch({ codes })}
        />
      ) : (
        <Note>{TEXT.CODES_HINT}</Note>
      )}
      <FormFooter label={TEXT.SAVE} isSaving={isSaving} error={error} />
    </form>
  );
}
