'use client';

import { COMMON_TEXT } from '@/shared/constants/common-text';
import { useState, type FormEvent } from 'react';

import { SelectField, TextField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { Panel } from '@/shared/components/base/Panel';
import { EmptyState } from '@/shared/components/base/StateViews';
import type { MutationState } from '@/shared/hooks/mutation-state';
import { formatDateTime } from '@/shared/utils/format';

import {
  CLINIC_TEXT as TEXT,
  WALLET_KIND_LABELS,
} from '../constants/clinic-text';
import type { Wallet, WalletEntryKind } from '../hooks/types';

import { money, tomanInput } from './clinic-ui';

type DeskKind = Extract<WalletEntryKind, 'charge' | 'refund' | 'adjust'>;

interface WalletPanelProps {
  contactId: string;
  wallet?: Wallet;
  isManager: boolean;
  entry: MutationState<{
    contactId: string;
    kind: WalletEntryKind;
    amount: number;
    note?: string;
  }>;
}

/** The patient's credit with every line, and desk charges or refunds (25.14). */
export function WalletPanel(props: WalletPanelProps) {
  const [kind, setKind] = useState<DeskKind>('charge');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const kinds: DeskKind[] = props.isManager
    ? ['charge', 'refund', 'adjust']
    : ['charge', 'refund'];

  const submit = (event: FormEvent) => {
    event.preventDefault();
    props.entry.run(
      {
        contactId: props.contactId,
        kind,
        amount: tomanInput(amount),
        note: note.trim() || undefined,
      },
      () => {
        setAmount('');
        setNote('');
      }
    );
  };

  const entries = props.wallet?.entries ?? [];
  return (
    <Panel title={TEXT.WALLET}>
      <div className="flex flex-col gap-4">
        <p className="text-sm">
          {TEXT.BALANCE}: <strong>{money(props.wallet?.balance ?? 0)}</strong>
        </p>
        {entries.length === 0 ? (
          <EmptyState text={TEXT.WALLET_EMPTY} />
        ) : (
          <ul className="divide-y divide-line text-sm">
            {entries.map(row => (
              <li key={row.id} className="flex justify-between gap-2 py-2">
                <span className="flex flex-col">
                  <span>{WALLET_KIND_LABELS[row.kind]}</span>
                  <span className="text-xs text-muted">
                    {formatDateTime(row.createdAt)}
                    {row.note ? `${COMMON_TEXT.LIST_SEPARATOR}${row.note}` : ''}
                  </span>
                </span>
                <span
                  className={`whitespace-nowrap ${row.amount < 0 ? 'text-danger' : 'text-good'}`}
                >
                  {row.amount < 0 ? '−' : '+'}
                  {money(Math.abs(row.amount))}
                </span>
              </li>
            ))}
          </ul>
        )}
        <form onSubmit={submit} className="flex flex-col gap-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <SelectField
              label={TEXT.WALLET_KIND}
              options={kinds.map(value => ({
                value,
                label: WALLET_KIND_LABELS[value],
              }))}
              value={kind}
              onChange={event => setKind(event.target.value as DeskKind)}
            />
            <TextField
              label={TEXT.AMOUNT}
              type="number"
              min={kind === 'adjust' ? undefined : 1}
              required
              value={amount}
              onChange={event => setAmount(event.target.value)}
            />
          </div>
          <TextField
            label={TEXT.NOTE_PLAIN}
            value={note}
            onChange={event => setNote(event.target.value)}
          />
          <FormFooter
            label={TEXT.WALLET_SAVE}
            isSaving={props.entry.isBusy}
            error={props.entry.error}
          />
        </form>
      </div>
    </Panel>
  );
}
