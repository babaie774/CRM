'use client';

import { useState, type FormEvent } from 'react';

import { SelectField, TextField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { SearchSelect } from '@/shared/components/base/SearchSelect';
import { useContactOptions } from '@/shared/hooks/useContactOptions';
import { tomansToRials } from '@/shared/utils/format';

import {
  COMMON_TEXT,
  DISCOUNT_KIND_LABELS,
  DISCOUNT_TEXT as TEXT,
} from '../constants/sales-growth-text';
import type { CreateDiscountCodeInput, DiscountKind } from '../hooks/types';

interface DiscountCodeFormProps {
  isSaving: boolean;
  error?: string;
  onSubmit: (input: CreateDiscountCodeInput) => void;
}

const KINDS = Object.entries(DISCOUNT_KIND_LABELS).map(([value, label]) => ({
  value,
  label,
}));
const numberOrNull = (value: string) => {
  const clean = value.replace(/\D/g, '');
  return clean ? Number(clean) : null;
};

export function DiscountCodeForm(props: DiscountCodeFormProps) {
  const contact = useContactOptions();
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [kind, setKind] = useState<DiscountKind>('percent');
  const [value, setValue] = useState('');
  const [startsOn, setStartsOn] = useState('');
  const [endsOn, setEndsOn] = useState('');
  const [maxUses, setMaxUses] = useState('');
  const [minAmount, setMinAmount] = useState('');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const raw = numberOrNull(value) ?? 0;
    const min = numberOrNull(minAmount);
    props.onSubmit({
      code: code.trim().toUpperCase(),
      name: name.trim(),
      kind,
      value: kind === 'amount' ? tomansToRials(raw) : raw,
      startsOn: startsOn || null,
      endsOn: endsOn || null,
      maxUses: numberOrNull(maxUses),
      minAmount: min === null ? null : tomansToRials(min),
      contactIds: contact.selected ? [contact.selected.value] : [],
    });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <TextField
          label={TEXT.CODE}
          hint={TEXT.CODE_HINT}
          dir="ltr"
          required
          value={code}
          onChange={event => setCode(event.target.value.toUpperCase())}
        />
        <TextField
          label={TEXT.NAME}
          required
          value={name}
          onChange={event => setName(event.target.value)}
        />
        <SelectField
          label={TEXT.KIND}
          options={KINDS}
          value={kind}
          onChange={event => setKind(event.target.value as DiscountKind)}
        />
        <TextField
          label={kind === 'percent' ? TEXT.VALUE_PERCENT : TEXT.VALUE_AMOUNT}
          inputMode="numeric"
          dir="ltr"
          required
          value={value}
          onChange={event => setValue(event.target.value)}
        />
        <TextField
          label={TEXT.STARTS_ON}
          type="date"
          dir="ltr"
          value={startsOn}
          onChange={event => setStartsOn(event.target.value)}
        />
        <TextField
          label={TEXT.ENDS_ON}
          type="date"
          dir="ltr"
          value={endsOn}
          onChange={event => setEndsOn(event.target.value)}
        />
        <TextField
          label={TEXT.MAX_USES}
          hint={TEXT.EMPTY_HINT}
          inputMode="numeric"
          dir="ltr"
          value={maxUses}
          onChange={event => setMaxUses(event.target.value)}
        />
        <TextField
          label={TEXT.MIN_AMOUNT}
          hint={TEXT.EMPTY_HINT}
          inputMode="numeric"
          dir="ltr"
          value={minAmount}
          onChange={event => setMinAmount(event.target.value)}
        />
      </div>
      <SearchSelect
        label={TEXT.ONLY_FOR}
        options={contact.options}
        selected={contact.selected}
        emptyText={COMMON_TEXT.NO_CONTACT}
        onSearch={contact.setSearch}
        onSelect={contact.setSelected}
      />
      <FormFooter
        label={TEXT.SAVE}
        isSaving={props.isSaving}
        error={props.error}
      />
    </form>
  );
}
