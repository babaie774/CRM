'use client';

import { useState, type FormEvent } from 'react';

import { SelectField, TextAreaField } from '@/shared/components/base/Field';
import type { SelectOption } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';

import { CALLS_TEXT as TEXT } from '../constants/calls-text';

interface TransferFormProps {
  users: SelectOption[];
  currentUserId: string | null;
  isSaving: boolean;
  error?: string;
  onSubmit: (input: { userId: string; note?: string }) => void;
}

/** Hands a call over to a colleague, who is notified. */
export function TransferForm(props: TransferFormProps) {
  const [userId, setUserId] = useState('');
  const [note, setNote] = useState('');
  const options = props.users.filter(
    user => user.value !== props.currentUserId
  );

  const submit = (event: FormEvent) => {
    event.preventDefault();
    props.onSubmit({ userId, note: note.trim() || undefined });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <SelectField
        label={TEXT.TRANSFER_TO}
        placeholder={TEXT.CHOOSE}
        required
        options={options}
        value={userId}
        onChange={event => setUserId(event.target.value)}
      />
      <TextAreaField
        label={TEXT.TRANSFER_NOTE}
        value={note}
        onChange={event => setNote(event.target.value)}
      />
      <FormFooter
        label={TEXT.SAVE_TRANSFER}
        isSaving={props.isSaving}
        error={props.error}
      />
    </form>
  );
}
