'use client';

import type { FormEvent } from 'react';

import {
  SelectField,
  TextAreaField,
  TextField,
} from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { Panel } from '@/shared/components/base/Panel';
import { SearchSelect } from '@/shared/components/base/SearchSelect';

import {
  CHEQUE_TEXT as TEXT,
  DIRECTION_LABELS,
  SAYAD_LENGTH,
} from '../constants/cheque-text';
import type { Cheque, ChequeDirection } from '../hooks/types';
import { useChequeForm } from '../hooks/useChequeForm';

const DIRECTION_OPTIONS = Object.entries(DIRECTION_LABELS).map(
  ([value, label]) => ({ value, label })
);
const TEXT_MAX = 120;
const NOTE_MAX = 500;

interface ChequeFormProps {
  initial: Cheque | null;
  onSaved: (cheque: Cheque) => void;
}

export function ChequeForm({ initial, onSaved }: ChequeFormProps) {
  const form = useChequeForm(initial, onSaved);
  const { fields, setField } = form;
  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (form.canSubmit) form.submit();
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <Panel title={TEXT.DETAILS}>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <SelectField
            label={TEXT.DIRECTION}
            options={DIRECTION_OPTIONS}
            value={form.direction}
            disabled={!form.isNew}
            onChange={event =>
              form.setDirection(event.target.value as ChequeDirection)
            }
          />
          <TextField
            label={TEXT.SAYAD}
            hint={TEXT.SAYAD_HINT}
            value={fields.sayadNumber}
            required
            dir="ltr"
            inputMode="numeric"
            autoComplete="off"
            maxLength={SAYAD_LENGTH}
            onChange={event => setField('sayadNumber', event.target.value)}
          />
          <TextField
            label={TEXT.PARTY}
            hint={
              form.direction === 'received'
                ? TEXT.PARTY_HINT_RECEIVED
                : TEXT.PARTY_HINT_PAID
            }
            value={fields.partyName}
            required
            maxLength={TEXT_MAX}
            onChange={event => setField('partyName', event.target.value)}
          />
          <TextField
            label={TEXT.AMOUNT}
            value={fields.amount}
            required
            type="number"
            min={1}
            inputMode="numeric"
            dir="ltr"
            onChange={event => setField('amount', event.target.value)}
          />
          <TextField
            label={TEXT.BANK}
            value={fields.bankName}
            required
            maxLength={TEXT_MAX}
            onChange={event => setField('bankName', event.target.value)}
          />
          <TextField
            label={TEXT.BRANCH}
            value={fields.branchName}
            maxLength={TEXT_MAX}
            onChange={event => setField('branchName', event.target.value)}
          />
          <TextField
            label={TEXT.SERIAL}
            value={fields.serialNumber}
            dir="ltr"
            maxLength={TEXT_MAX}
            onChange={event => setField('serialNumber', event.target.value)}
          />
          <SearchSelect
            label={TEXT.CONTACT}
            options={form.contact.options}
            selected={form.contact.selected}
            emptyText={TEXT.CONTACT_EMPTY}
            onSearch={form.contact.setSearch}
            onSelect={form.contact.setSelected}
          />
          <TextField
            label={TEXT.ISSUE_DATE}
            type="date"
            value={fields.issueDate}
            onChange={event => setField('issueDate', event.target.value)}
          />
          <TextField
            label={TEXT.DUE_DATE}
            type="date"
            value={fields.dueDate}
            required
            onChange={event => setField('dueDate', event.target.value)}
          />
          <div className="sm:col-span-2">
            <TextAreaField
              label={TEXT.NOTE}
              value={fields.note}
              rows={2}
              maxLength={NOTE_MAX}
              onChange={event => setField('note', event.target.value)}
            />
          </div>
        </div>
      </Panel>
      <FormFooter
        label={form.isNew ? TEXT.CREATE : TEXT.SAVE}
        isSaving={form.isSaving}
        error={form.error}
      />
    </form>
  );
}
