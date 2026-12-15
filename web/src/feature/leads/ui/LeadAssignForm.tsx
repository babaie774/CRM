'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import {
  SelectField,
  TextField,
  type SelectOption,
} from '@/shared/components/base/Field';

import { LEAD_DETAIL_TEXT, LEADS_TEXT } from '../constants/leads-text';

interface LeadAssignFormProps {
  currentUserId: string | null;
  users: SelectOption[];
  isSaving: boolean;
  error?: string;
  onSubmit: (input: { userId: string; reason?: string }) => void;
}

export function LeadAssignForm(props: LeadAssignFormProps) {
  const [userId, setUserId] = useState('');
  const [reason, setReason] = useState('');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    props.onSubmit({ userId, reason: reason.trim() || undefined });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <SelectField
        label={LEAD_DETAIL_TEXT.ASSIGN_TO}
        options={props.users.filter(user => user.value !== props.currentUserId)}
        placeholder={LEADS_TEXT.TO_QUEUE}
        value={userId}
        onChange={event => setUserId(event.target.value)}
      />
      <TextField
        label={LEAD_DETAIL_TEXT.ASSIGN_REASON}
        hint={LEAD_DETAIL_TEXT.ASSIGN_REASON_HINT}
        value={reason}
        onChange={event => setReason(event.target.value)}
        required={Boolean(props.currentUserId)}
      />
      {props.error ? (
        <p role="alert" className="text-sm text-danger">
          {props.error}
        </p>
      ) : null}
      <div className="flex justify-end">
        <Button type="submit" isBusy={props.isSaving}>
          {LEAD_DETAIL_TEXT.DO_ASSIGN}
        </Button>
      </div>
    </form>
  );
}
