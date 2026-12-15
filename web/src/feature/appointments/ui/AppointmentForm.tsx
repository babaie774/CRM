'use client';

import { useState, type FormEvent } from 'react';

import type { NewAppointmentInput } from '../hooks/useAppointmentWeek';
import { Button } from '@/shared/components/base/Button';
import {
  SelectField,
  TextField,
  type SelectOption,
} from '@/shared/components/base/Field';
import { SearchSelect } from '@/shared/components/base/SearchSelect';
import { todayInputDate } from '@/shared/utils/format';

import {
  APPOINTMENTS_TEXT,
  REMINDER_OPTIONS,
} from '../constants/appointments-text';

interface AppointmentFormProps {
  providers: SelectOption[];
  contacts: {
    options: SelectOption[];
    selected: SelectOption | null;
    setSearch: (text: string) => void;
    setSelected: (option: SelectOption | null) => void;
  };
  isSaving: boolean;
  error?: string;
  initial?: NewAppointmentInput;
  onSubmit: (input: NewAppointmentInput) => void;
}

export function AppointmentForm(props: AppointmentFormProps) {
  const [values, setValues] = useState<NewAppointmentInput>(
    props.initial ?? {
      title: '',
      date: todayInputDate(),
      start: '10:00',
      end: '11:00',
      providerUserId: '',
      reminder: '1440',
      location: '',
      note: '',
    }
  );
  const set = (key: keyof NewAppointmentInput) => (value: string) =>
    setValues(current => ({ ...current, [key]: value }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    props.onSubmit(values);
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <TextField
        label={APPOINTMENTS_TEXT.APPOINTMENT_TITLE}
        value={values.title}
        onChange={event => set('title')(event.target.value)}
        required
      />
      <SearchSelect
        label={APPOINTMENTS_TEXT.CONTACT}
        options={props.contacts.options}
        selected={props.contacts.selected}
        emptyText={APPOINTMENTS_TEXT.CONTACT_EMPTY}
        onSearch={props.contacts.setSearch}
        onSelect={props.contacts.setSelected}
      />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <TextField
          label={APPOINTMENTS_TEXT.DATE}
          type="date"
          dir="ltr"
          value={values.date}
          onChange={event => set('date')(event.target.value)}
          required
        />
        <TextField
          label={APPOINTMENTS_TEXT.START}
          type="time"
          dir="ltr"
          value={values.start}
          onChange={event => set('start')(event.target.value)}
          required
        />
        <TextField
          label={APPOINTMENTS_TEXT.END}
          type="time"
          dir="ltr"
          value={values.end}
          onChange={event => set('end')(event.target.value)}
          required
        />
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <SelectField
          label={APPOINTMENTS_TEXT.PROVIDER}
          placeholder={APPOINTMENTS_TEXT.PROVIDER}
          options={props.providers}
          value={values.providerUserId}
          onChange={event => set('providerUserId')(event.target.value)}
        />
        <SelectField
          label={APPOINTMENTS_TEXT.REMINDER}
          options={REMINDER_OPTIONS}
          value={values.reminder}
          onChange={event => set('reminder')(event.target.value)}
        />
      </div>
      <TextField
        label={APPOINTMENTS_TEXT.LOCATION}
        value={values.location}
        onChange={event => set('location')(event.target.value)}
      />
      <TextField
        label={APPOINTMENTS_TEXT.NOTE}
        value={values.note}
        onChange={event => set('note')(event.target.value)}
      />
      {props.error ? (
        <p role="alert" className="text-sm text-danger">
          {props.error}
        </p>
      ) : null}
      <div className="flex justify-end">
        <Button type="submit" isBusy={props.isSaving}>
          {APPOINTMENTS_TEXT.SAVE}
        </Button>
      </div>
    </form>
  );
}
