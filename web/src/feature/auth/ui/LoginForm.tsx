'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { TextField } from '@/shared/components/base/Field';

import { AUTH_TEXT } from '../constants/auth-text';
import { useLoginFlow } from '../hooks/useLoginFlow';

export function LoginForm() {
  const flow = useLoginFlow();
  const [tenantSlug, setTenantSlug] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    flow.submit({ tenantSlug, phone, password, otp });
  };

  if (flow.isResuming) {
    return (
      <p role="status" className="text-center text-sm text-muted">
        {AUTH_TEXT.RESUMING}
      </p>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-col gap-4"
      noValidate={false}
    >
      <h1 className="text-xl font-bold">{AUTH_TEXT.TITLE}</h1>
      <TextField
        label={AUTH_TEXT.TENANT}
        hint={AUTH_TEXT.TENANT_HINT}
        value={tenantSlug}
        onChange={event => setTenantSlug(event.target.value)}
        autoComplete="organization"
        dir="ltr"
      />
      <TextField
        label={AUTH_TEXT.PHONE}
        value={phone}
        onChange={event => setPhone(event.target.value)}
        autoComplete="username"
        inputMode="tel"
        dir="ltr"
        required
      />
      <TextField
        label={AUTH_TEXT.PASSWORD}
        type="password"
        value={password}
        onChange={event => setPassword(event.target.value)}
        autoComplete="current-password"
        dir="ltr"
        required
      />
      {flow.needsCode ? (
        <TextField
          label={AUTH_TEXT.OTP}
          hint={AUTH_TEXT.OTP_HINT}
          value={otp}
          onChange={event => setOtp(event.target.value)}
          autoComplete="one-time-code"
          inputMode="numeric"
          pattern="[0-9]{6}"
          maxLength={6}
          dir="ltr"
          required
        />
      ) : null}
      {flow.error ? (
        <p role="alert" className="text-sm text-danger">
          {flow.error}
        </p>
      ) : null}
      <Button type="submit" isBusy={flow.isSubmitting}>
        {AUTH_TEXT.SUBMIT}
      </Button>
    </form>
  );
}
