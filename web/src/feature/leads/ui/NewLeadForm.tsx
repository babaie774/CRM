'use client';

import { useState, type FormEvent } from 'react';

import type { NewLeadInput } from '../hooks/useLeadList';
import { Button } from '@/shared/components/base/Button';
import {
  SelectField,
  TextAreaField,
  TextField,
  type SelectOption,
} from '@/shared/components/base/Field';
import { SearchSelect } from '@/shared/components/base/SearchSelect';

import { LEADS_TEXT } from '../constants/leads-text';

interface NewLeadFormProps {
  contacts: {
    options: SelectOption[];
    selected: SelectOption | null;
    setSearch: (text: string) => void;
    setSelected: (option: SelectOption | null) => void;
  };
  campaignOptions: SelectOption[];
  hasMarketing: boolean;
  isSaving: boolean;
  error?: string;
  onSubmit: (input: NewLeadInput) => void;
}

const EMPTY: NewLeadInput = {
  isExisting: false,
  name: '',
  phone: '',
  email: '',
  source: '',
  city: '',
  topic: '',
  need: '',
  campaignId: '',
};

export function NewLeadForm(props: NewLeadFormProps) {
  const [input, setInput] = useState<NewLeadInput>(EMPTY);
  const set = (changes: Partial<NewLeadInput>) =>
    setInput(current => ({ ...current, ...changes }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    props.onSubmit(input);
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <fieldset className="flex flex-wrap gap-4">
        <legend className="mb-1 text-sm font-bold">
          {LEADS_TEXT.CONTACT_MODE}
        </legend>
        {[false, true].map(isExisting => (
          <label
            key={String(isExisting)}
            className="flex min-h-6 items-center gap-2 text-sm"
          >
            <input
              type="radio"
              name="lead-contact-mode"
              checked={input.isExisting === isExisting}
              onChange={() => set({ isExisting })}
              className="size-6 focus-visible:outline-2 focus-visible:outline-accent"
            />
            {isExisting ? LEADS_TEXT.EXISTING_CONTACT : LEADS_TEXT.NEW_PERSON}
          </label>
        ))}
      </fieldset>
      {input.isExisting ? (
        <SearchSelect
          label={LEADS_TEXT.CONTACT}
          options={props.contacts.options}
          selected={props.contacts.selected}
          emptyText={LEADS_TEXT.CONTACT_EMPTY}
          onSearch={props.contacts.setSearch}
          onSelect={props.contacts.setSelected}
        />
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <TextField
            label={LEADS_TEXT.NAME}
            value={input.name}
            onChange={event => set({ name: event.target.value })}
            autoComplete="off"
          />
          <TextField
            label={LEADS_TEXT.PHONE}
            value={input.phone}
            onChange={event => set({ phone: event.target.value })}
            inputMode="tel"
            dir="ltr"
            hint={LEADS_TEXT.PHONE_HINT}
            required
          />
          <TextField
            label={LEADS_TEXT.EMAIL}
            type="email"
            dir="ltr"
            value={input.email}
            onChange={event => set({ email: event.target.value })}
          />
        </div>
      )}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <TextField
          label={LEADS_TEXT.SOURCE}
          value={input.source}
          onChange={event => set({ source: event.target.value })}
        />
        <TextField
          label={LEADS_TEXT.CITY}
          value={input.city}
          onChange={event => set({ city: event.target.value })}
        />
        <TextField
          label={LEADS_TEXT.TOPIC}
          value={input.topic}
          hint={LEADS_TEXT.TOPIC_HINT}
          onChange={event => set({ topic: event.target.value })}
        />
        {props.hasMarketing ? (
          <SelectField
            label={LEADS_TEXT.CAMPAIGN_FILTER}
            options={props.campaignOptions}
            placeholder={LEADS_TEXT.ALL_CAMPAIGNS}
            value={input.campaignId}
            onChange={event => set({ campaignId: event.target.value })}
          />
        ) : null}
      </div>
      <TextAreaField
        label={LEADS_TEXT.NEED}
        value={input.need}
        onChange={event => set({ need: event.target.value })}
      />
      {props.error ? (
        <p role="alert" className="text-sm text-danger">
          {props.error}
        </p>
      ) : null}
      <div className="flex justify-end">
        <Button type="submit" isBusy={props.isSaving}>
          {LEADS_TEXT.SAVE}
        </Button>
      </div>
    </form>
  );
}
