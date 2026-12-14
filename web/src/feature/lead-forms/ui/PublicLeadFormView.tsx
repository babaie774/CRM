'use client';

import { useState, type FormEvent } from 'react';

import type { FormFieldMode } from '../hooks/types';
import { Button } from '@/shared/components/base/Button';
import { TextAreaField, TextField } from '@/shared/components/base/Field';
import { ErrorNote } from '@/shared/components/base/StateViews';

import { PUBLIC_FORM_TEXT } from '../constants/lead-forms-text';
import {
  usePublicLeadForm,
  type PublicFormValues,
} from '../hooks/usePublicLeadForm';

const EMPTY: PublicFormValues = {
  name: '',
  phone: '',
  email: '',
  city: '',
  need: '',
  website: '',
};

const isShown = (mode: FormFieldMode) => mode !== 'hidden';

export function PublicLeadFormView({ token }: { token: string }) {
  const page = usePublicLeadForm(token);
  const [values, setValues] = useState<PublicFormValues>(EMPTY);
  const set = (changes: Partial<PublicFormValues>) =>
    setValues(current => ({ ...current, ...changes }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    page.send(values);
  };

  if (page.isLoading)
    return <p className="text-sm text-muted">{PUBLIC_FORM_TEXT.LOADING}</p>;
  if (page.hasError || !page.form)
    return <ErrorNote text={PUBLIC_FORM_TEXT.NOT_FOUND} />;

  const { fields } = page.form;

  return (
    <div className="flex flex-col gap-4">
      <header>
        <h1 className="text-xl font-bold">{page.form.title}</h1>
        {page.form.description ? (
          <p className="mt-1 text-sm whitespace-pre-line text-muted">
            {page.form.description}
          </p>
        ) : null}
      </header>
      {page.isSent ? (
        <p
          role="status"
          className="rounded-md border border-good bg-good-soft p-3 text-sm text-good"
        >
          {page.sentMessage || PUBLIC_FORM_TEXT.DEFAULT_SUCCESS}
        </p>
      ) : (
        <form onSubmit={submit} className="flex flex-col gap-3">
          <TextField
            label={PUBLIC_FORM_TEXT.NAME}
            autoComplete="name"
            required
            value={values.name}
            onChange={event => set({ name: event.target.value })}
          />
          <TextField
            label={PUBLIC_FORM_TEXT.PHONE}
            autoComplete="tel"
            inputMode="tel"
            dir="ltr"
            required
            value={values.phone}
            onChange={event => set({ phone: event.target.value })}
          />
          {isShown(fields.email) ? (
            <TextField
              label={PUBLIC_FORM_TEXT.EMAIL}
              type="email"
              autoComplete="email"
              dir="ltr"
              required={fields.email === 'required'}
              value={values.email}
              onChange={event => set({ email: event.target.value })}
            />
          ) : null}
          {isShown(fields.city) ? (
            <TextField
              label={PUBLIC_FORM_TEXT.CITY}
              autoComplete="address-level2"
              required={fields.city === 'required'}
              value={values.city}
              onChange={event => set({ city: event.target.value })}
            />
          ) : null}
          {isShown(fields.need) ? (
            <TextAreaField
              label={PUBLIC_FORM_TEXT.NEED}
              required={fields.need === 'required'}
              value={values.need}
              onChange={event => set({ need: event.target.value })}
            />
          ) : null}
          <div aria-hidden="true" className="sr-only">
            <label>
              {PUBLIC_FORM_TEXT.HONEYPOT}
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={values.website}
                onChange={event => set({ website: event.target.value })}
              />
            </label>
          </div>
          {page.sendError ? <ErrorNote text={page.sendError} /> : null}
          <Button type="submit" isBusy={page.isSending}>
            {PUBLIC_FORM_TEXT.SUBMIT}
          </Button>
        </form>
      )}
    </div>
  );
}
