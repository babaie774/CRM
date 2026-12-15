'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { TextField } from '@/shared/components/base/Field';

import { CLINIC_TEXT as TEXT } from '../constants/clinic-text';

import { localToIso } from './clinic-ui';

const MS_IN_DAY = 86_400_000;
const LOCAL_INPUT_LENGTH = 16;

/** The suggested day N days from now at the same time, for datetime-local. */
const suggested = (days: number | null): string => {
  if (!days) return '';
  const value = new Date(Date.now() + days * MS_IN_DAY);
  const local = new Date(value.getTime() - value.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, LOCAL_INPUT_LENGTH);
};

interface NextBookingFormProps {
  nextInDays: number | null;
  isBusy: boolean;
  onSubmit: (startsAt: string) => void;
}

export function NextBookingForm(props: NextBookingFormProps) {
  const [when, setWhen] = useState(suggested(props.nextInDays));
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (when) props.onSubmit(localToIso(when));
  };
  return (
    <form onSubmit={submit} className="flex flex-wrap items-end gap-2">
      <TextField
        label={TEXT.NEXT_BOOKING}
        type="datetime-local"
        required
        value={when}
        onChange={event => setWhen(event.target.value)}
      />
      <Button type="submit" variant="secondary" isBusy={props.isBusy}>
        {TEXT.BOOK_NEXT}
      </Button>
    </form>
  );
}
