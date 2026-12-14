'use client';

import type { FormEvent } from 'react';

import { TextField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';

import { EXT_TEXT as TEXT } from '../constants/ext-text';
import type { ObjectField, ObjectRecordItem } from '../hooks/types';
import { readFormValues } from '../utils/record-values';

import { ContactPicker } from './ContactPicker';
import { RecordFields } from './RecordFields';

export interface RecordFormValue {
  title: string;
  data: ObjectRecordItem['data'];
  contactId: string | null;
}

/** Create or edit form built from the type's fields. */
export function RecordForm({
  fields,
  record,
  isSaving,
  error,
  onSave,
}: {
  fields: ObjectField[];
  record?: ObjectRecordItem;
  isSaving: boolean;
  error?: string;
  onSave: (value: RecordFormValue) => void;
}) {
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const contactId = String(form.get('contactId') ?? '');
    onSave({
      title: String(form.get('title') ?? '').trim(),
      data: readFormValues(fields, form),
      contactId: contactId || null,
    });
  };
  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <TextField
        name="title"
        label={TEXT.TITLE}
        required
        defaultValue={record?.title ?? ''}
      />
      <ContactPicker
        name="contactId"
        label={TEXT.CONTACT}
        id={record?.contactId ?? null}
        idLabel={record?.contactName ?? null}
      />
      <RecordFields fields={fields} values={record?.data ?? {}} />
      <FormFooter label={TEXT.SAVE} isSaving={isSaving} error={error} />
    </form>
  );
}
