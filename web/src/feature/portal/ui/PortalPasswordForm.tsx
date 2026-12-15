'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { TextField } from '@/shared/components/base/Field';

import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  PORTAL_TEXT,
} from '../constants/portal-text';
import { usePortalPassword } from '../hooks/usePortalHome';

export function PortalPasswordForm() {
  const state = usePortalPassword();
  const [currentPassword, setCurrentPassword] = useState('');
  const [password, setPassword] = useState('');

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    state.change({ currentPassword, password }, () => {
      setCurrentPassword('');
      setPassword('');
    });
  };

  return (
    <form onSubmit={onSubmit} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <p className="text-xs text-muted sm:col-span-2">
        {PORTAL_TEXT.CHANGE_PASSWORD_HINT}
      </p>
      <TextField
        label={PORTAL_TEXT.CURRENT_PASSWORD}
        type="password"
        value={currentPassword}
        onChange={event => setCurrentPassword(event.target.value)}
        autoComplete="current-password"
        dir="ltr"
        required
      />
      <TextField
        label={PORTAL_TEXT.NEW_PASSWORD}
        hint={PORTAL_TEXT.PASSWORD_HINT}
        type="password"
        value={password}
        minLength={PASSWORD_MIN_LENGTH}
        maxLength={PASSWORD_MAX_LENGTH}
        onChange={event => setPassword(event.target.value)}
        autoComplete="new-password"
        dir="ltr"
        required
      />
      {state.error ? (
        <p role="alert" className="text-sm text-danger sm:col-span-2">
          {state.error}
        </p>
      ) : null}
      {state.isChanged ? (
        <p role="status" className="text-sm text-good sm:col-span-2">
          {PORTAL_TEXT.PASSWORD_CHANGED}
        </p>
      ) : null}
      <div className="flex justify-end sm:col-span-2">
        <Button type="submit" variant="secondary" isBusy={state.isSaving}>
          {PORTAL_TEXT.SAVE}
        </Button>
      </div>
    </form>
  );
}
