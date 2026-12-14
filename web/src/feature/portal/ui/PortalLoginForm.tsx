'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { TextField } from '@/shared/components/base/Field';

import { PORTAL_PATHS, PORTAL_TEXT } from '../constants/portal-text';
import { usePortalLogin } from '../hooks/usePortalAuth';

export function PortalLoginForm() {
  const flow = usePortalLogin();
  const [tenantSlug, setTenantSlug] = useState(flow.defaultTenant);
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    flow.submit({ tenantSlug, phone, password });
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <h1 className="text-xl font-bold">{PORTAL_TEXT.LOGIN_TITLE}</h1>
      <TextField
        label={PORTAL_TEXT.TENANT}
        hint={PORTAL_TEXT.TENANT_HINT}
        value={tenantSlug}
        onChange={event => setTenantSlug(event.target.value)}
        autoComplete="organization"
        dir="ltr"
        required
      />
      <TextField
        label={PORTAL_TEXT.PHONE}
        value={phone}
        onChange={event => setPhone(event.target.value)}
        autoComplete="username"
        inputMode="tel"
        dir="ltr"
        required
      />
      <TextField
        label={PORTAL_TEXT.PASSWORD}
        type="password"
        value={password}
        onChange={event => setPassword(event.target.value)}
        autoComplete="current-password"
        dir="ltr"
        required
      />
      {flow.error ? (
        <p role="alert" className="text-sm text-danger">
          {flow.error}
        </p>
      ) : null}
      <Button type="submit" isBusy={flow.isSubmitting}>
        {PORTAL_TEXT.LOGIN}
      </Button>
      <Link
        href={PORTAL_PATHS.RESET}
        className="inline-flex min-h-6 items-center self-start text-sm text-info hover:underline focus-visible:outline-2 focus-visible:outline-accent"
      >
        {PORTAL_TEXT.FORGOT}
      </Link>
    </form>
  );
}
