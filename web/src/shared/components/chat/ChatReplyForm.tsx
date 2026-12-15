'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { TextAreaField } from '@/shared/components/base/Field';
import { ErrorNote } from '@/shared/components/base/StateViews';

const REPLY_ROWS = 3;

interface ChatReplyFormProps {
  label: string;
  submitLabel: string;
  maxLength: number;
  isBusy: boolean;
  error?: string;
  /** Called with the text; call `done` once it is sent to clear the box. */
  onSend: (body: string, done: () => void) => void;
}

export function ChatReplyForm({
  label,
  submitLabel,
  maxLength,
  isBusy,
  error,
  onSend,
}: ChatReplyFormProps) {
  const [body, setBody] = useState('');
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!body.trim()) return;
    onSend(body.trim(), () => setBody(''));
  };
  return (
    <form onSubmit={submit} className="grid gap-2">
      <TextAreaField
        label={label}
        rows={REPLY_ROWS}
        maxLength={maxLength}
        value={body}
        onChange={event => setBody(event.target.value)}
        required
      />
      {error ? <ErrorNote text={error} /> : null}
      <div>
        <Button type="submit" isBusy={isBusy}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
