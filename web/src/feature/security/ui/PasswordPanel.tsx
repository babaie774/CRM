'use client';

import { useState, type FormEvent } from 'react';

import { TextField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { Panel } from '@/shared/components/base/Panel';
import type { MutationState } from '@/shared/hooks/mutation-state';

import { ACCOUNT_TEXT as TEXT } from '../constants/security-text';

const MIN_LENGTH = 8;
const MAX_LENGTH = 128;

interface PasswordPanelProps {
  password: MutationState<
    { currentPassword: string; newPassword: string },
    null
  >;
}

/** Change my own password; other devices stay signed in until revoked. */
export function PasswordPanel({ password }: PasswordPanelProps) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [repeat, setRepeat] = useState('');
  const [isSaved, setIsSaved] = useState(false);
  const mismatch = repeat.length > 0 && next !== repeat;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (mismatch) return;
    setIsSaved(false);
    password.run({ currentPassword: current, newPassword: next }, () => {
      setCurrent('');
      setNext('');
      setRepeat('');
      setIsSaved(true);
    });
  };

  return (
    <Panel title={TEXT.PASSWORD}>
      <form onSubmit={submit} className="flex flex-col gap-3">
        <TextField
          label={TEXT.CURRENT}
          type="password"
          autoComplete="current-password"
          value={current}
          required
          maxLength={MAX_LENGTH}
          onChange={event => setCurrent(event.target.value)}
        />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <TextField
            label={TEXT.NEW}
            hint={TEXT.NEW_HINT}
            type="password"
            autoComplete="new-password"
            value={next}
            required
            minLength={MIN_LENGTH}
            maxLength={MAX_LENGTH}
            onChange={event => setNext(event.target.value)}
          />
          <TextField
            label={TEXT.REPEAT}
            type="password"
            autoComplete="new-password"
            value={repeat}
            required
            error={mismatch ? TEXT.MISMATCH : undefined}
            onChange={event => setRepeat(event.target.value)}
          />
        </div>
        {isSaved ? (
          <p role="status" className="text-sm text-good">
            {TEXT.SAVED}
          </p>
        ) : null}
        <FormFooter
          label={TEXT.SAVE}
          isSaving={password.isBusy}
          error={password.error}
        />
      </form>
    </Panel>
  );
}
