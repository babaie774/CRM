'use client';

import { useState, type FormEvent } from 'react';

import type { TicketChannel, TicketPriority } from '../hooks/types';
import type { NewTicketInput } from '../hooks/useTicketQueue';
import { Button } from '@/shared/components/base/Button';
import {
  SelectField,
  TextField,
  type SelectOption,
} from '@/shared/components/base/Field';
import { SearchSelect } from '@/shared/components/base/SearchSelect';

import {
  CHANNEL_LABELS,
  PRIORITY_LABELS,
  TICKETS_TEXT,
} from '../constants/tickets-text';

const toOptions = (labels: Record<string, string>): SelectOption[] =>
  Object.entries(labels).map(([value, label]) => ({ value, label }));

interface TicketFormProps {
  categoryOptions: SelectOption[];
  contacts: {
    options: SelectOption[];
    selected: SelectOption | null;
    setSearch: (text: string) => void;
    setSelected: (option: SelectOption | null) => void;
  };
  isSaving: boolean;
  error?: string;
  onSubmit: (input: NewTicketInput) => void;
}

export function TicketForm(props: TicketFormProps) {
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TicketPriority>('normal');
  const [channel, setChannel] = useState<TicketChannel>('phone');
  const [categoryId, setCategoryId] = useState('');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    props.onSubmit({ subject, description, priority, channel, categoryId });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <TextField
        label={TICKETS_TEXT.SUBJECT}
        value={subject}
        onChange={event => setSubject(event.target.value)}
        required
      />
      <SearchSelect
        label={TICKETS_TEXT.CONTACT}
        options={props.contacts.options}
        selected={props.contacts.selected}
        emptyText={TICKETS_TEXT.CONTACT_EMPTY}
        onSearch={props.contacts.setSearch}
        onSelect={props.contacts.setSelected}
      />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <SelectField
          label={TICKETS_TEXT.CATEGORY}
          options={[
            { value: '', label: TICKETS_TEXT.NO_CATEGORY },
            ...props.categoryOptions,
          ]}
          value={categoryId}
          onChange={event => setCategoryId(event.target.value)}
        />
        <SelectField
          label={TICKETS_TEXT.PRIORITY}
          options={toOptions(PRIORITY_LABELS)}
          value={priority}
          onChange={event => setPriority(event.target.value as TicketPriority)}
        />
        <SelectField
          label={TICKETS_TEXT.CHANNEL}
          options={toOptions(CHANNEL_LABELS)}
          value={channel}
          onChange={event => setChannel(event.target.value as TicketChannel)}
        />
      </div>
      <TextField
        label={TICKETS_TEXT.DESCRIPTION}
        value={description}
        onChange={event => setDescription(event.target.value)}
      />
      {props.error ? (
        <p role="alert" className="text-sm text-danger">
          {props.error}
        </p>
      ) : null}
      <div className="flex justify-end">
        <Button type="submit" isBusy={props.isSaving}>
          {TICKETS_TEXT.SAVE}
        </Button>
      </div>
    </form>
  );
}
