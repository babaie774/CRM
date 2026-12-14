'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { TextField } from '@/shared/components/base/Field';

import {
  CODE_LENGTH,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  PORTAL_PATHS,
  PORTAL_TEXT,
} from '../constants/portal-text';
import { usePortalReset } from '../hooks/usePortalAuth';

const LINK_CLASS =
  'inline-flex min-h-6 items-center self-start text-sm text-info hover:underline focus-visible:outline-2 focus-visible:outline-accent';

export function PortalResetForm() {
  const flow = usePortalReset();
  const [tenantSlug, setTenantSlug] = useState(flow.defaultTenant);
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');

  if (flow.isDone) {
    return (
      <div className="flex flex-col gap-4">
        <p role="status" className="text-sm text-good">
          {PORTAL_TEXT.RESET_DONE}
        </p>
        <Link href={PORTAL_PATHS.LOGIN} className={LINK_CLASS}>
          {PORTAL_TEXT.BACK_TO_LOGIN}
        </Link>
      </div>
    );
  }

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (flow.isCodeSent) flow.confirm({ tenantSlug, phone, code, password });
    else flow.sendCode(tenantSlug, phone);
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <h1 className="text-xl font-bold">{PORTAL_TEXT.RESET_TITLE}</h1>
      <p className="text-sm text-muted">
        {flow.isCodeSent
          ? PORTAL_TEXT.CODE_SENT
          : PORTAL_TEXT.RESET_REQUEST_HINT}
      </p>
      <TextField
        label={PORTAL_TEXT.TENANT}
        value={tenantSlug}
        onChange={event => setTenantSlug(event.target.value)}
        autoComplete="organization"
        dir="ltr"
        readOnly={flow.isCodeSent}
        required
      />
      <TextField
        label={PORTAL_TEXT.PHONE}
        value={phone}
        onChange={event => setPhone(event.target.value)}
        autoComplete="username"
        inputMode="tel"
        dir="ltr"
        readOnly={flow.isCodeSent}
        required
      />
      {flow.isCodeSent ? (
        <>
          <TextField
            label={PORTAL_TEXT.CODE}
            value={code}
            inputMode="numeric"
            autoComplete="one-time-code"
            minLength={CODE_LENGTH}
            maxLength={CODE_LENGTH}
            onChange={event => setCode(event.target.value)}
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
        </>
      ) : null}
      {flow.error ? (
        <p role="alert" className="text-sm text-danger">
          {flow.error}
        </p>
      ) : null}
      <Button
        type="submit"
        isBusy={flow.isCodeSent ? flow.isConfirming : flow.isSending}
      >
        {flow.isCodeSent ? PORTAL_TEXT.RESET_SUBMIT : PORTAL_TEXT.SEND_CODE}
      </Button>
      <Link href={PORTAL_PATHS.LOGIN} className={LINK_CLASS}>
        {PORTAL_TEXT.BACK_TO_LOGIN}
      </Link>
    </form>
  );
}
