'use client';

import { useState, type FormEvent } from 'react';

import type { MessageChannel, MessageTemplate } from '../hooks/types';
import { Button } from '@/shared/components/base/Button';
import { SelectField, TextField } from '@/shared/components/base/Field';

import { CHANNEL_LABELS, MESSAGES_TEXT } from '../constants/messages-text';

const CHANNEL_OPTIONS = Object.entries(CHANNEL_LABELS).map(
  ([value, label]) => ({ value, label })
);

interface TemplateFormProps {
  template: MessageTemplate | null;
  isSaving: boolean;
  error?: string;
  onSubmit: (input: {
    name: string;
    channel: MessageChannel;
    subject?: string;
    body: string;
    isActive: boolean;
  }) => void;
}

export function TemplateForm({
  template,
  isSaving,
  error,
  onSubmit,
}: TemplateFormProps) {
  const [name, setName] = useState(template?.name ?? '');
  const [channel, setChannel] = useState<MessageChannel>(
    template?.channel ?? 'sms'
  );
  const [subject, setSubject] = useState(template?.subject ?? '');
  const [body, setBody] = useState(template?.body ?? '');
  const [isActive, setIsActive] = useState(template?.isActive ?? true);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit({ name, channel, subject, body, isActive });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <TextField
          label={MESSAGES_TEXT.NAME}
          value={name}
          onChange={event => setName(event.target.value)}
          required
        />
        <SelectField
          label={MESSAGES_TEXT.CHANNEL}
          options={CHANNEL_OPTIONS}
          value={channel}
          onChange={event => setChannel(event.target.value as MessageChannel)}
        />
      </div>
      {channel === 'email' ? (
        <TextField
          label={MESSAGES_TEXT.SUBJECT}
          value={subject}
          onChange={event => setSubject(event.target.value)}
        />
      ) : null}
      <TextField
        label={MESSAGES_TEXT.BODY}
        hint={MESSAGES_TEXT.BODY_HINT}
        value={body}
        onChange={event => setBody(event.target.value)}
        required
      />
      <label className="flex min-h-9 items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={isActive}
          onChange={event => setIsActive(event.target.checked)}
          className="size-6 accent-sidebar"
        />
        {MESSAGES_TEXT.ACTIVE}
      </label>
      {error ? (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : null}
      <div className="flex justify-end">
        <Button type="submit" isBusy={isSaving}>
          {MESSAGES_TEXT.SAVE}
        </Button>
      </div>
    </form>
  );
}
