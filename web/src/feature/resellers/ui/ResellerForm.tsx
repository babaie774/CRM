'use client';

import { useState, type FormEvent } from 'react';

import { CheckboxField, TextField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { SearchSelect } from '@/shared/components/base/SearchSelect';
import { useContactOptions } from '@/shared/hooks/useContactOptions';

import {
  NOTE_MAX,
  RATE_MAX,
  RATE_STEP,
  REGION_MAX,
  RESELLER_TEXT as TEXT,
} from '../constants/resellers-text';
import type { Reseller, SaveResellerInput } from '../hooks/types';

interface ResellerFormProps {
  reseller?: Reseller;
  isSaving: boolean;
  error?: string;
  onSubmit: (input: SaveResellerInput) => void;
}

export function ResellerForm(props: ResellerFormProps) {
  const { reseller } = props;
  const contact = useContactOptions(
    reseller
      ? { value: reseller.contactId, label: reseller.contactName ?? '—' }
      : null
  );
  const [region, setRegion] = useState(reseller?.region ?? '');
  const [rate, setRate] = useState(String(reseller?.commissionRate ?? 10));
  const [isActive, setActive] = useState(reseller?.isActive ?? true);
  const [note, setNote] = useState(reseller?.note ?? '');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!contact.selected) return;
    props.onSubmit({
      contactId: contact.selected.value,
      region: region.trim() || null,
      commissionRate: Number(rate) || 0,
      isActive,
      note: note.trim() || null,
    });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <SearchSelect
        label={TEXT.CONTACT}
        options={contact.options}
        selected={contact.selected}
        emptyText={TEXT.NO_CONTACT}
        onSearch={contact.setSearch}
        onSelect={contact.setSelected}
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <TextField
          label={TEXT.REGION}
          maxLength={REGION_MAX}
          value={region}
          onChange={event => setRegion(event.target.value)}
        />
        <TextField
          label={TEXT.RATE}
          type="number"
          dir="ltr"
          min={0}
          max={RATE_MAX}
          step={RATE_STEP}
          required
          value={rate}
          onChange={event => setRate(event.target.value)}
        />
      </div>
      <TextField
        label={TEXT.NOTE}
        maxLength={NOTE_MAX}
        value={note}
        onChange={event => setNote(event.target.value)}
      />
      <CheckboxField
        label={TEXT.ACTIVE}
        checked={isActive}
        onChange={setActive}
      />
      <p className="text-sm text-muted">{TEXT.PORTAL_NOTE}</p>
      <FormFooter
        label={TEXT.SAVE}
        isSaving={props.isSaving}
        error={props.error}
      />
    </form>
  );
}
