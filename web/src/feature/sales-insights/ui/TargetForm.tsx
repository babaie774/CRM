'use client';

import { useState, type FormEvent } from 'react';

import { SelectField, TextField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { todayInputDate, tomansToRials } from '@/shared/utils/format';

import { TARGETS_TEXT as TEXT } from '../constants/sales-insights-text';
import type { SaveSalesTargetInput } from '../hooks/types';

interface TargetFormProps {
  users: { value: string; label: string }[];
  isSaving: boolean;
  error?: string;
  onSubmit: (input: SaveSalesTargetInput) => void;
}

const digits = (value: string) => value.replace(/\D/g, '');
const numberOrNull = (value: string) => (value ? Number(value) : null);

export function TargetForm(props: TargetFormProps) {
  const [values, setValues] = useState({
    userId: '',
    startsOn: todayInputDate(),
    endsOn: todayInputDate(),
    wonTomans: '',
    wonDeals: '',
    convertedLeads: '',
  });
  const set = (patch: Partial<typeof values>) =>
    setValues(current => ({ ...current, ...patch }));
  const submit = (event: FormEvent) => {
    event.preventDefault();
    props.onSubmit({
      userId: values.userId || null,
      startsOn: values.startsOn,
      endsOn: values.endsOn,
      wonAmount: values.wonTomans
        ? tomansToRials(Number(values.wonTomans))
        : null,
      wonDeals: numberOrNull(values.wonDeals),
      convertedLeads: numberOrNull(values.convertedLeads),
    });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <SelectField
          label={TEXT.WHO}
          placeholder={TEXT.TEAM}
          options={props.users}
          value={values.userId}
          onChange={event => set({ userId: event.target.value })}
        />
        <TextField
          label={TEXT.STARTS}
          type="date"
          dir="ltr"
          required
          value={values.startsOn}
          onChange={event => set({ startsOn: event.target.value })}
        />
        <TextField
          label={TEXT.ENDS}
          type="date"
          dir="ltr"
          required
          value={values.endsOn}
          onChange={event => set({ endsOn: event.target.value })}
        />
        <TextField
          label={TEXT.WON_AMOUNT}
          inputMode="numeric"
          dir="ltr"
          value={values.wonTomans}
          onChange={event => set({ wonTomans: digits(event.target.value) })}
        />
        <TextField
          label={TEXT.WON_DEALS}
          inputMode="numeric"
          dir="ltr"
          value={values.wonDeals}
          onChange={event => set({ wonDeals: digits(event.target.value) })}
        />
        <TextField
          label={TEXT.CONVERTED}
          inputMode="numeric"
          dir="ltr"
          value={values.convertedLeads}
          onChange={event =>
            set({ convertedLeads: digits(event.target.value) })
          }
        />
      </div>
      <FormFooter
        label={TEXT.SAVE}
        isSaving={props.isSaving}
        error={props.error}
      />
    </form>
  );
}
