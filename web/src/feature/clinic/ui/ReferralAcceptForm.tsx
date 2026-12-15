'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { SelectField, type SelectOption } from '@/shared/components/base/Field';

import { CLINIC_TEXT as TEXT } from '../constants/clinic-text';
import type { Referral } from '../hooks/types';

interface ReferralAcceptFormProps {
  referral: Referral;
  doctors: SelectOption[];
  services: SelectOption[];
  isBusy: boolean;
  onAccept: (input: { doctorUserId: string; serviceId: string }) => void;
  onCancel: () => void;
}

/** Reception puts a referred patient in the new doctor's queue. */
export function ReferralAcceptForm(props: ReferralAcceptFormProps) {
  const [doctor, setDoctor] = useState(props.referral.toUserId ?? '');
  const [service, setService] = useState(props.referral.serviceId ?? '');
  const submit = (event: FormEvent) => {
    event.preventDefault();
    props.onAccept({ doctorUserId: doctor, serviceId: service });
  };
  return (
    <form onSubmit={submit} className="flex flex-wrap items-end gap-2">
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
      <Button type="submit" variant="secondary" isBusy={props.isBusy}>
        {TEXT.ACCEPT}
      </Button>
      <Button variant="ghost" isBusy={props.isBusy} onClick={props.onCancel}>
        {TEXT.CANCEL}
      </Button>
    </form>
  );
}
