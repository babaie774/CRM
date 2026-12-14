'use client';

import { useState, type FormEvent } from 'react';

import { CheckboxField, TextField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';

import { CLINIC_TEXT as TEXT } from '../constants/clinic-text';

import { tomanInput, toNumber } from './clinic-ui';

interface FinishVisitFormProps {
  followUpDays: number | null;
  isSaving: boolean;
  error?: string;
  onSubmit: (input: {
    isBilled: boolean;
    extraAmount?: number;
    nextInDays: number | null;
  }) => void;
}

/** Ends the visit and hands money and the next booking to reception (28.10). */
export function FinishVisitForm(props: FinishVisitFormProps) {
  const [isBilled, setIsBilled] = useState(true);
  const [extra, setExtra] = useState('');
  const [nextIn, setNextIn] = useState(
    props.followUpDays ? String(props.followUpDays) : ''
  );

  const submit = (event: FormEvent) => {
    event.preventDefault();
    props.onSubmit({
      isBilled,
      extraAmount: extra ? tomanInput(extra) : undefined,
      nextInDays: nextIn ? toNumber(nextIn) : null,
    });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <CheckboxField
        label={TEXT.IS_BILLED}
        checked={isBilled}
        onChange={setIsBilled}
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <TextField
          label={TEXT.EXTRA_AMOUNT}
          type="number"
          min={0}
          value={extra}
          onChange={event => setExtra(event.target.value)}
        />
        <TextField
          label={TEXT.NEXT_IN_DAYS}
          type="number"
          min={1}
          value={nextIn}
          onChange={event => setNextIn(event.target.value)}
        />
      </div>
      <FormFooter
        label={TEXT.FINISH_SAVE}
        isSaving={props.isSaving}
        error={props.error}
      />
    </form>
  );
}
