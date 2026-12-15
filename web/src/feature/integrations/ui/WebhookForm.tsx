'use client';

import { useState, type FormEvent } from 'react';

import type { Webhook } from '../hooks/types';
import { Button } from '@/shared/components/base/Button';
import { TextField } from '@/shared/components/base/Field';

import {
  ALL_EVENTS,
  INTEGRATIONS_TEXT,
  URL_MAX_LENGTH,
} from '../constants/integrations-text';
import { useWebhookForm } from '../hooks/useWebhooks';

interface WebhookFormProps {
  webhook?: Webhook;
  events: string[];
  onSaved: (secret: string | null) => void;
}

export function WebhookForm({ webhook, events, onSaved }: WebhookFormProps) {
  const form = useWebhookForm(webhook?.id);
  const [url, setUrl] = useState(webhook?.url ?? '');
  const [description, setDescription] = useState(webhook?.description ?? '');
  const [chosen, setChosen] = useState<string[]>(
    webhook?.events ?? [ALL_EVENTS]
  );
  const [isActive, setIsActive] = useState(webhook?.isActive ?? true);
  const isAll = chosen.includes(ALL_EVENTS);

  const toggle = (event: string, isOn: boolean) =>
    setChosen(current =>
      isOn ? [...current, event] : current.filter(item => item !== event)
    );

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    form.save(
      {
        url: url.trim(),
        description: description.trim() || undefined,
        events: isAll ? [ALL_EVENTS] : chosen,
        isActive,
      },
      onSaved
    );
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      <TextField
        label={INTEGRATIONS_TEXT.URL}
        type="url"
        dir="ltr"
        value={url}
        maxLength={URL_MAX_LENGTH}
        onChange={event => setUrl(event.target.value)}
        required
      />
      <TextField
        label={INTEGRATIONS_TEXT.DESCRIPTION}
        value={description}
        onChange={event => setDescription(event.target.value)}
      />
      <fieldset className="flex flex-col gap-1">
        <legend className="text-sm font-bold">
          {INTEGRATIONS_TEXT.EVENTS}
        </legend>
        <label className="flex min-h-6 items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={isAll}
            onChange={event => toggle(ALL_EVENTS, event.target.checked)}
            className="size-6 focus-visible:outline-2 focus-visible:outline-accent"
          />
          {INTEGRATIONS_TEXT.ALL_EVENTS}
        </label>
        {isAll ? null : (
          <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2" dir="ltr">
            {events.map(name => (
              <label
                key={name}
                className="flex min-h-6 items-center gap-2 text-sm"
              >
                <input
                  type="checkbox"
                  checked={chosen.includes(name)}
                  onChange={event => toggle(name, event.target.checked)}
                  className="size-6 focus-visible:outline-2 focus-visible:outline-accent"
                />
                {name}
              </label>
            ))}
          </div>
        )}
      </fieldset>
      <label className="flex min-h-6 items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={isActive}
          onChange={event => setIsActive(event.target.checked)}
          className="size-6 focus-visible:outline-2 focus-visible:outline-accent"
        />
        {INTEGRATIONS_TEXT.IS_ACTIVE}
      </label>
      {form.error ? (
        <p role="alert" className="text-sm text-danger">
          {form.error}
        </p>
      ) : null}
      <div className="flex justify-end">
        <Button
          type="submit"
          isBusy={form.isSaving}
          disabled={chosen.length === 0}
        >
          {INTEGRATIONS_TEXT.SAVE}
        </Button>
      </div>
    </form>
  );
}
