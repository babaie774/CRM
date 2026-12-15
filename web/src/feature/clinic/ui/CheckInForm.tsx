'use client';

import { useState, type FormEvent, type ReactNode } from 'react';

import {
  SelectField,
  TextField,
  type SelectOption,
} from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { SearchSelect } from '@/shared/components/base/SearchSelect';
import { useContactOptions } from '@/shared/hooks/useContactOptions';

import { CLINIC_TEXT as TEXT } from '../constants/clinic-text';

export interface CheckInValues {
  contactId: string;
  doctorUserId: string;
  serviceId: string;
  note?: string;
}

interface CheckInFormProps {
  doctors: SelectOption[];
  services: SelectOption[];
  label: string;
  hasNote?: boolean;
  isSaving: boolean;
  error?: string;
  onSubmit: (values: CheckInValues, reset: () => void) => void;
  children?: ReactNode;
}

/** Patient, doctor and service: shared by walk-in check-in and new bookings. */
export function CheckInForm(props: CheckInFormProps) {
  const contacts = useContactOptions();
  const [doctor, setDoctor] = useState('');
  const [service, setService] = useState('');
  const [note, setNote] = useState('');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!contacts.selected) return;
    props.onSubmit(
      {
        contactId: contacts.selected.value,
        doctorUserId: doctor,
        serviceId: service,
        note: note.trim() || undefined,
      },
      () => {
        contacts.setSelected(null);
        setNote('');
      }
    );
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <SearchSelect
        label={TEXT.PATIENT}
        options={contacts.options}
        selected={contacts.selected}
        emptyText={TEXT.NO_CONTACT}
        onSearch={contacts.setSearch}
        onSelect={contacts.setSelected}
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <SelectField
          label={TEXT.DOCTOR}
          required
          placeholder={TEXT.DOCTOR}
          options={props.doctors}
          value={doctor}
          onChange={event => setDoctor(event.target.value)}
        />
        <SelectField
          label={TEXT.SERVICE}
          required
          placeholder={TEXT.SERVICE}
          options={props.services}
          value={service}
          onChange={event => setService(event.target.value)}
        />
      </div>
      {props.children}
      {props.hasNote === false ? null : (
        <TextField
          label={TEXT.NOTE}
          value={note}
          onChange={event => setNote(event.target.value)}
        />
      )}
      <FormFooter
        label={props.label}
        isSaving={props.isSaving}
        error={props.error}
      />
    </form>
  );
}
