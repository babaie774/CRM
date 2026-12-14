'use client';

import type { FormEvent } from 'react';

import type { Contact, ContactType, LifecycleStage } from '../hooks/types';
import { Button } from '@/shared/components/base/Button';
import { SelectField, TextField } from '@/shared/components/base/Field';

import { CONTACTS_TEXT, STAGE_LABELS } from '../constants/contacts-text';
import { useContactForm } from '../hooks/useContactForm';

const TYPE_OPTIONS = [
  { value: 'person', label: CONTACTS_TEXT.PERSON },
  { value: 'organization', label: CONTACTS_TEXT.ORGANIZATION },
];
const STAGE_OPTIONS = Object.entries(STAGE_LABELS).map(([value, label]) => ({
  value,
  label,
}));

interface ContactFormProps {
  contact?: Contact;
  onSaved: (contact: Contact) => void;
}

export function ContactForm({ contact, onSaved }: ContactFormProps) {
  const form = useContactForm({ contact, onSaved });
  const { values, change } = form;

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    form.submit();
  };

  return (
    <form onSubmit={onSubmit} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <SelectField
        label={CONTACTS_TEXT.TYPE}
        options={TYPE_OPTIONS}
        value={values.type}
        onChange={event => change('type', event.target.value as ContactType)}
      />
      <SelectField
        label={CONTACTS_TEXT.STAGE}
        options={STAGE_OPTIONS}
        value={values.lifecycleStage}
        onChange={event =>
          change('lifecycleStage', event.target.value as LifecycleStage)
        }
      />
      <TextField
        label={CONTACTS_TEXT.NAME}
        value={values.name}
        onChange={event => change('name', event.target.value)}
        required
      />
      <TextField
        label={CONTACTS_TEXT.PHONES}
        hint={CONTACTS_TEXT.PHONES_HINT}
        value={values.phones}
        onChange={event => change('phones', event.target.value)}
        inputMode="tel"
        dir="ltr"
      />
      <TextField
        label={CONTACTS_TEXT.EMAILS}
        value={values.emails}
        onChange={event => change('emails', event.target.value)}
        dir="ltr"
      />
      <TextField
        label={CONTACTS_TEXT.CITY}
        value={values.city}
        onChange={event => change('city', event.target.value)}
      />
      <TextField
        label={CONTACTS_TEXT.SOURCE}
        value={values.source}
        onChange={event => change('source', event.target.value)}
      />
      <TextField
        label={CONTACTS_TEXT.TAGS}
        hint={CONTACTS_TEXT.TAGS_HINT}
        value={values.tags}
        onChange={event => change('tags', event.target.value)}
      />
      <div className="sm:col-span-2">
        <TextField
          label={CONTACTS_TEXT.DESCRIPTION}
          value={values.description}
          onChange={event => change('description', event.target.value)}
        />
      </div>
      {form.error ? (
        <p role="alert" className="text-sm text-danger sm:col-span-2">
          {form.error}
        </p>
      ) : null}
      <div className="flex justify-end sm:col-span-2">
        <Button type="submit" isBusy={form.isSaving}>
          {CONTACTS_TEXT.SAVE}
        </Button>
      </div>
    </form>
  );
}
