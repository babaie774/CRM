'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { TextField } from '@/shared/components/base/Field';
import { Panel } from '@/shared/components/base/Panel';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatDateTime } from '@/shared/utils/format';

import {
  INTEGRATIONS_TEXT,
  KEY_NAME_MAX_LENGTH,
} from '../constants/integrations-text';
import { useApiKeys } from '../hooks/useApiKeys';

import { SecretNote } from './SecretNote';

export function ApiKeysPanel() {
  const keys = useApiKeys();
  const [name, setName] = useState('');
  const [canWrite, setCanWrite] = useState(false);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    keys.create({ name: name.trim(), canWrite });
    setName('');
    setCanWrite(false);
  };

  return (
    <Panel title={INTEGRATIONS_TEXT.KEYS}>
      <p className="mb-3 text-sm text-muted">{INTEGRATIONS_TEXT.KEYS_HINT}</p>
      {keys.createdKey ? (
        <SecretNote
          text={INTEGRATIONS_TEXT.NEW_KEY_VALUE}
          value={keys.createdKey}
          onDone={keys.clearCreatedKey}
        />
      ) : null}
      <form
        onSubmit={onSubmit}
        className="mb-4 flex flex-wrap items-end gap-3 border-b border-line pb-4"
      >
        <div className="min-w-56 flex-1">
          <TextField
            label={INTEGRATIONS_TEXT.KEY_NAME}
            value={name}
            maxLength={KEY_NAME_MAX_LENGTH}
            onChange={event => setName(event.target.value)}
            required
          />
        </div>
        <label className="flex min-h-9 items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={canWrite}
            onChange={event => setCanWrite(event.target.checked)}
            className="size-6 focus-visible:outline-2 focus-visible:outline-accent"
          />
          {INTEGRATIONS_TEXT.CAN_WRITE}
        </label>
        <Button type="submit" isBusy={keys.isCreating}>
          {INTEGRATIONS_TEXT.CREATE}
        </Button>
      </form>
      {keys.createError ? <ErrorNote text={keys.createError} /> : null}
      {keys.revokeError ? <ErrorNote text={keys.revokeError} /> : null}
      {keys.isLoading ? <LoadingRows /> : null}
      {keys.hasError ? <ErrorNote text={INTEGRATIONS_TEXT.LOAD_ERROR} /> : null}
      {!keys.isLoading && keys.keys.length === 0 ? (
        <EmptyState text={INTEGRATIONS_TEXT.NO_KEYS} />
      ) : null}
      <ul className="divide-y divide-line text-sm">
        {keys.keys.map(key => (
          <li
            key={key.id}
            className="flex flex-wrap items-center justify-between gap-2 py-2"
          >
            <div className="min-w-0">
              <p className="font-bold">
                {key.name}{' '}
                <span className="font-normal text-muted" dir="ltr">
                  {key.displayPrefix}…
                </span>
              </p>
              <p className="text-xs text-muted">
                {key.canWrite
                  ? INTEGRATIONS_TEXT.READ_WRITE
                  : INTEGRATIONS_TEXT.READ_ONLY}{' '}
                · {INTEGRATIONS_TEXT.LAST_USED}:{' '}
                {key.lastUsedAt
                  ? formatDateTime(key.lastUsedAt)
                  : INTEGRATIONS_TEXT.NEVER}
              </p>
            </div>
            {key.revokedAt ? (
              <Chip label={INTEGRATIONS_TEXT.REVOKED} tone="bad" />
            ) : (
              <Button
                variant="ghost"
                aria-label={INTEGRATIONS_TEXT.REVOKE_LABEL(key.name)}
                isBusy={keys.revokingId === key.id}
                onClick={() => keys.revoke(key.id)}
              >
                {INTEGRATIONS_TEXT.REVOKE}
              </Button>
            )}
          </li>
        ))}
      </ul>
    </Panel>
  );
}
