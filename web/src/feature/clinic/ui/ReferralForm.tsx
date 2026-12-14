'use client';

import { useState, type FormEvent } from 'react';

import {
  SelectField,
  TextAreaField,
  type SelectOption,
} from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';

import { CLINIC_TEXT as TEXT } from '../constants/clinic-text';

interface ReferralFormProps {
  doctors: SelectOption[];
  departments: string[];
  services: SelectOption[];
  isSaving: boolean;
  error?: string;
  onSubmit: (
    input: {
      toUserId?: string;
      toDepartment?: string;
      serviceId?: string;
      reason: string;
    },
    reset: () => void
  ) => void;
}

/** Refer to another doctor or a department (28.07). */
export function ReferralForm(props: ReferralFormProps) {
  const [doctor, setDoctor] = useState('');
  const [department, setDepartment] = useState('');
  const [service, setService] = useState('');
  const [reason, setReason] = useState('');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    props.onSubmit(
      {
        toUserId: doctor || undefined,
        toDepartment: doctor ? undefined : department || undefined,
        serviceId: service || undefined,
        reason: reason.trim(),
      },
      () => setReason('')
    );
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <SelectField
          label={TEXT.TO_DOCTOR}
          placeholder={TEXT.NONE}
          options={props.doctors}
          value={doctor}
          onChange={event => setDoctor(event.target.value)}
        />
        <SelectField
          label={TEXT.TO_DEPARTMENT}
          placeholder={TEXT.NONE}
          disabled={Boolean(doctor)}
          options={props.departments.map(name => ({
            value: name,
            label: name,
          }))}
          value={department}
          onChange={event => setDepartment(event.target.value)}
        />
        <SelectField
          label={TEXT.SERVICE}
          placeholder={TEXT.NONE}
          options={props.services}
          value={service}
          onChange={event => setService(event.target.value)}
        />
      </div>
      <TextAreaField
        label={TEXT.REASON}
        required
        rows={2}
        value={reason}
        onChange={event => setReason(event.target.value)}
      />
      <FormFooter
        label={TEXT.REFER_SAVE}
        isSaving={props.isSaving}
        error={props.error}
      />
    </form>
  );
}
