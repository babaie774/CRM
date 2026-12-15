'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { SelectField, TextField } from '@/shared/components/base/Field';
import { Panel } from '@/shared/components/base/Panel';
import type { MutationState } from '@/shared/hooks/mutation-state';

import { CHEQUE_TEXT as TEXT, STATUS_LABELS } from '../constants/cheque-text';
import type {
  ChangeChequeStatusInput,
  Cheque,
  ChequeStatus,
} from '../hooks/types';

import { Hint } from './cheque-ui';

const NOTE_MAX = 500;
const TEXT_MAX = 120;

interface StatusChangePanelProps {
  cheque: Cheque;
  change: MutationState<{ id: string; body: ChangeChequeStatusInput }>;
}

/** Moves a cheque along its allowed statuses; each move goes to history. */
export function StatusChangePanel({ cheque, change }: StatusChangePanelProps) {
  const [status, setStatus] = useState<ChequeStatus | ''>('');
  const [spentTo, setSpentTo] = useState('');
  const [note, setNote] = useState('');
  const options = cheque.nextStatuses.map(value => ({
    value,
    label: STATUS_LABELS[value],
  }));

  if (options.length === 0) {
    return (
      <Panel title={TEXT.CHANGE_STATUS}>
        <Hint>{TEXT.NO_MOVES}</Hint>
      </Panel>
    );
  }

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!status) return;
    change.run(
      {
        id: cheque.id,
        body: {
          status,
          spentTo: status === 'spent' ? spentTo.trim() : undefined,
          note: note.trim() || undefined,
        },
      },
      () => {
        setStatus('');
        setSpentTo('');
        setNote('');
      }
    );
  };

  return (
    <Panel title={TEXT.CHANGE_STATUS}>
      <form onSubmit={onSubmit} className="flex flex-col gap-3">
        <SelectField
          label={TEXT.NEW_STATUS}
          options={options}
          placeholder="—"
          value={status}
          required
          onChange={event => setStatus(event.target.value as ChequeStatus)}
        />
        {status === 'spent' ? (
          <TextField
            label={TEXT.SPENT_TO}
            hint={TEXT.SPENT_TO_HINT}
            value={spentTo}
            required
            maxLength={TEXT_MAX}
            onChange={event => setSpentTo(event.target.value)}
          />
        ) : null}
        <TextField
          label={TEXT.NOTE}
          value={note}
          maxLength={NOTE_MAX}
          onChange={event => setNote(event.target.value)}
        />
        {change.error ? (
          <p role="alert" className="text-sm text-danger">
            {change.error}
          </p>
        ) : null}
        <div className="flex justify-end">
          <Button type="submit" isBusy={change.isBusy} disabled={!status}>
            {TEXT.APPLY_STATUS}
          </Button>
        </div>
      </form>
    </Panel>
  );
}
