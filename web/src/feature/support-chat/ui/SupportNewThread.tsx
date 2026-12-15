'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { TextAreaField, TextField } from '@/shared/components/base/Field';
import { ErrorNote } from '@/shared/components/base/StateViews';

import {
  SUPPORT_BODY_MAX,
  SUPPORT_CHAT_TEXT as TEXT,
  SUPPORT_SUBJECT_MAX,
} from '../constants/support-chat-text';

const BODY_ROWS = 5;

interface SupportNewThreadProps {
  isBusy: boolean;
  error?: string;
  onSend: (subject: string, body: string) => void;
}

export function SupportNewThread({
  isBusy,
  error,
  onSend,
}: SupportNewThreadProps) {
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSend(subject.trim(), body.trim());
  };
  return (
    <form onSubmit={submit} className="grid gap-3">
      <TextField
        label={TEXT.SUBJECT}
        value={subject}
        maxLength={SUPPORT_SUBJECT_MAX}
        onChange={event => setSubject(event.target.value)}
        required
      />
      <TextAreaField
        label={TEXT.BODY}
        rows={BODY_ROWS}
        value={body}
        maxLength={SUPPORT_BODY_MAX}
        onChange={event => setBody(event.target.value)}
        required
      />
      {error ? <ErrorNote text={error} /> : null}
      <div>
        <Button type="submit" isBusy={isBusy}>
          {TEXT.SEND}
        </Button>
      </div>
    </form>
  );
}
