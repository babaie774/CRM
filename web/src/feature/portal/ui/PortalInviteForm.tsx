'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { TextField } from '@/shared/components/base/Field';

import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  PORTAL_TEXT,
} from '../constants/portal-text';
import { usePortalInvite } from '../hooks/usePortalAuth';

export function PortalInviteForm() {
  const flow = usePortalInvite();
  const [password, setPassword] = useState('');

  if (!flow.hasToken) {
    return (
      <p role="alert" className="text-sm text-danger">
        {PORTAL_TEXT.INVITE_MISSING}
      </p>
    );
  }

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    flow.submit(password);
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <h1 className="text-xl font-bold">{PORTAL_TEXT.INVITE_TITLE}</h1>
      <p className="text-sm text-muted">{PORTAL_TEXT.INVITE_HINT}</p>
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
      {flow.error ? (
        <p role="alert" className="text-sm text-danger">
          {flow.error}
        </p>
      ) : null}
      <Button type="submit" isBusy={flow.isSubmitting}>
        {PORTAL_TEXT.INVITE_SUBMIT}
      </Button>
    </form>
  );
}
