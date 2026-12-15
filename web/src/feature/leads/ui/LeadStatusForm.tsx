'use client';

import { useState, type FormEvent } from 'react';

import type { LeadStatus } from '../hooks/types';
import { Button } from '@/shared/components/base/Button';
import {
  SelectField,
  TextField,
  type SelectOption,
} from '@/shared/components/base/Field';

import {
  LEAD_DETAIL_TEXT,
  LEAD_STATUS_LABELS,
  LOST_REASONS_TEXT,
} from '../constants/leads-text';

const STATUS_OPTIONS = Object.entries(LEAD_STATUS_LABELS).map(
  ([value, label]) => ({ value, label })
);

interface LeadStatusFormProps {
  current: LeadStatus;
  reasonOptions: SelectOption[];
  isSaving: boolean;
  error?: string;
  onSubmit: (input: {
    status: LeadStatus;
    lostReasonId?: string;
    note?: string;
  }) => void;
}

export function LeadStatusForm(props: LeadStatusFormProps) {
  const [status, setStatus] = useState<LeadStatus>(props.current);
  const [reasonId, setReasonId] = useState('');
  const [note, setNote] = useState('');
  const isLost = status === 'lost';

  const submit = (event: FormEvent) => {
    event.preventDefault();
    props.onSubmit({
      status,
      lostReasonId: isLost ? reasonId : undefined,
      note: note.trim() || undefined,
    });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <SelectField
        label={LEAD_DETAIL_TEXT.NEW_STATUS}
        options={STATUS_OPTIONS}
        value={status}
        onChange={event => setStatus(event.target.value as LeadStatus)}
      />
      {isLost ? (
        <SelectField
          label={LEAD_DETAIL_TEXT.LOST_REASON}
          options={props.reasonOptions}
          placeholder={
            props.reasonOptions.length ? '' : LOST_REASONS_TEXT.EMPTY
          }
          value={reasonId}
          onChange={event => setReasonId(event.target.value)}
          required
        />
      ) : null}
      <TextField
        label={LEAD_DETAIL_TEXT.NOTE}
        hint={LEAD_DETAIL_TEXT.REOPEN_HINT}
        value={note}
        onChange={event => setNote(event.target.value)}
      />
      {props.error ? (
        <p role="alert" className="text-sm text-danger">
          {props.error}
        </p>
      ) : null}
      <div className="flex justify-end">
        <Button type="submit" isBusy={props.isSaving}>
          {LEAD_DETAIL_TEXT.APPLY}
        </Button>
      </div>
    </form>
  );
}
