'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import {
  SelectField,
  TextField,
  type SelectOption,
} from '@/shared/components/base/Field';
import { formatNumber } from '@/shared/utils/format';

import { LEADS_TEXT } from '../constants/leads-text';

interface TransferLeadsFormProps {
  users: SelectOption[];
  isSaving: boolean;
  error?: string;
  moved?: number;
  onSubmit: (input: {
    fromUserId: string;
    toUserId: string;
    reason: string;
  }) => void;
}

export function TransferLeadsForm(props: TransferLeadsFormProps) {
  const [fromUserId, setFromUserId] = useState('');
  const [toUserId, setToUserId] = useState('');
  const [reason, setReason] = useState('');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    props.onSubmit({ fromUserId, toUserId, reason });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <p className="text-sm text-muted">{LEADS_TEXT.TRANSFER_HINT}</p>
      <SelectField
        label={LEADS_TEXT.FROM_USER}
        options={props.users}
        placeholder=""
        value={fromUserId}
        onChange={event => setFromUserId(event.target.value)}
        required
      />
      <SelectField
        label={LEADS_TEXT.TO_USER}
        options={props.users.filter(user => user.value !== fromUserId)}
        placeholder={LEADS_TEXT.TO_QUEUE}
        value={toUserId}
        onChange={event => setToUserId(event.target.value)}
      />
      <TextField
        label={LEADS_TEXT.REASON}
        value={reason}
        onChange={event => setReason(event.target.value)}
        required
      />
      {props.error ? (
        <p role="alert" className="text-sm text-danger">
          {props.error}
        </p>
      ) : null}
      {props.moved !== undefined ? (
        <p role="status" className="text-sm text-good">
          {LEADS_TEXT.TRANSFER_DONE(formatNumber(props.moved))}
        </p>
      ) : null}
      <div className="flex justify-end">
        <Button type="submit" isBusy={props.isSaving}>
          {LEADS_TEXT.DO_TRANSFER}
        </Button>
      </div>
    </form>
  );
}
