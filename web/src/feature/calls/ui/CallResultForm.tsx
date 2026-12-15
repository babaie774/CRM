'use client';

import { useState, type FormEvent } from 'react';

import {
  SelectField,
  TextAreaField,
  TextField,
} from '@/shared/components/base/Field';
import type { SelectOption } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { KeyHints } from '@/shared/components/base/KeyHints';
import { useResultKeys } from '@/shared/hooks/useResultKeys';

import { CALLS_TEXT as TEXT, OUTCOME_LABELS } from '../constants/calls-text';
import type { Call, CallOutcome, CallResultInput } from '../hooks/types';

interface CallResultFormProps {
  call: Call;
  users: SelectOption[];
  isSaving: boolean;
  error?: string;
  onSubmit: (input: CallResultInput) => void;
}

/** The standard result of a call, with the next step when it needs one. */
export function CallResultForm(props: CallResultFormProps) {
  const outcomes = Object.entries(OUTCOME_LABELS).map(([value, label]) => ({
    value,
    label,
  }));
  const [outcome, setOutcome] = useState<CallOutcome | ''>(
    props.call.outcome ?? ''
  );
  const [note, setNote] = useState(props.call.note ?? '');
  const [nextAt, setNextAt] = useState('');
  const [nextUserId, setNextUserId] = useState(props.call.userId ?? '');
  const isFollowUp = outcome === 'needs_follow_up';
  const formRef = useResultKeys(
    outcomes.map(item => item.value),
    value => setOutcome(value as CallOutcome)
  );

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!outcome) return;
    props.onSubmit({
      outcome,
      note: note.trim() || undefined,
      nextActionAt: nextAt || undefined,
      nextActionUserId: nextAt ? nextUserId || undefined : undefined,
    });
  };

  return (
    <form ref={formRef} onSubmit={submit} className="flex flex-col gap-4">
      <SelectField
        label={TEXT.OUTCOME}
        placeholder={TEXT.CHOOSE}
        required
        options={outcomes}
        value={outcome}
        onChange={event => setOutcome(event.target.value as CallOutcome)}
      />
      <KeyHints labels={outcomes.map(item => item.label)} />
      <TextAreaField
        label={TEXT.NOTE}
        value={note}
        onChange={event => setNote(event.target.value)}
      />
      <TextField
        label={TEXT.NEXT_AT}
        type="datetime-local"
        required={isFollowUp}
        hint={TEXT.NEXT_HINT}
        value={nextAt}
        onChange={event => setNextAt(event.target.value)}
      />
      {nextAt ? (
        <SelectField
          label={TEXT.NEXT_USER}
          options={props.users}
          value={nextUserId}
          onChange={event => setNextUserId(event.target.value)}
        />
      ) : null}
      <FormFooter
        label={TEXT.SAVE_RESULT}
        isSaving={props.isSaving}
        error={props.error}
      />
    </form>
  );
}
