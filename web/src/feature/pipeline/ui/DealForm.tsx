'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { TextField, type SelectOption } from '@/shared/components/base/Field';
import { SearchSelect } from '@/shared/components/base/SearchSelect';

import { PIPELINE_TEXT } from '../constants/pipeline-text';

interface DealFormProps {
  contactOptions: SelectOption[];
  contact: SelectOption | null;
  isSaving: boolean;
  error?: string;
  onContactSearch: (text: string) => void;
  onContactSelect: (option: SelectOption | null) => void;
  onSubmit: (input: {
    title: string;
    valueTomans: string;
    closeDate: string;
  }) => void;
}

export function DealForm(props: DealFormProps) {
  const [title, setTitle] = useState('');
  const [valueTomans, setValueTomans] = useState('');
  const [closeDate, setCloseDate] = useState('');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    props.onSubmit({ title, valueTomans, closeDate });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <TextField
        label={PIPELINE_TEXT.DEAL_TITLE}
        value={title}
        onChange={event => setTitle(event.target.value)}
        required
      />
      <SearchSelect
        label={PIPELINE_TEXT.CONTACT}
        options={props.contactOptions}
        selected={props.contact}
        emptyText={PIPELINE_TEXT.CONTACT_EMPTY}
        onSearch={props.onContactSearch}
        onSelect={props.onContactSelect}
      />
      <TextField
        label={PIPELINE_TEXT.VALUE}
        inputMode="numeric"
        dir="ltr"
        value={valueTomans}
        onChange={event => setValueTomans(event.target.value)}
      />
      <TextField
        label={PIPELINE_TEXT.CLOSE_DATE}
        type="date"
        dir="ltr"
        value={closeDate}
        onChange={event => setCloseDate(event.target.value)}
      />
      {props.error ? (
        <p role="alert" className="text-sm text-danger">
          {props.error}
        </p>
      ) : null}
      <div className="flex justify-end">
        <Button type="submit" isBusy={props.isSaving} disabled={!props.contact}>
          {PIPELINE_TEXT.SAVE}
        </Button>
      </div>
    </form>
  );
}
