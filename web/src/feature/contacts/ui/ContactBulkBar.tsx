'use client';

import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { ConfirmModal } from '@/shared/components/base/ConfirmModal';
import { SelectField, TextField } from '@/shared/components/base/Field';
import { formatNumber } from '@/shared/utils/format';

import {
  BULK_ACTION_LABELS,
  CONTACTS_TEXT as TEXT,
  STAGE_LABELS,
} from '../constants/contacts-text';
import type { useContactList } from '../hooks/useContactList';
import type { ContactBulkAction } from '../hooks/types';

type ContactListState = ReturnType<typeof useContactList>;

const ACTIONS = Object.keys(BULK_ACTION_LABELS) as ContactBulkAction[];

function BulkValue({ list }: { list: ContactListState }) {
  const { bulk } = list;
  if (bulk.action === 'assign_owner') {
    return (
      <SelectField
        label={TEXT.OWNER}
        options={list.users}
        placeholder={TEXT.NONE}
        value={bulk.value}
        onChange={event => bulk.setValue(event.target.value)}
      />
    );
  }
  if (bulk.action === 'set_stage') {
    return (
      <SelectField
        label={TEXT.STAGE}
        options={Object.entries(STAGE_LABELS).map(([value, label]) => ({
          value,
          label,
        }))}
        placeholder={TEXT.NONE}
        value={bulk.value}
        onChange={event => bulk.setValue(event.target.value)}
      />
    );
  }
  if (bulk.action === 'delete') return null;
  return (
    <TextField
      label={TEXT.TAG}
      value={bulk.value}
      onChange={event => bulk.setValue(event.target.value)}
    />
  );
}

/** Owner, tag, stage or delete for the selected contacts at once (15.13). */
export function ContactBulkBar({
  list,
  onSms,
}: {
  list: ContactListState;
  onSms: () => void;
}) {
  const [isConfirming, setIsConfirming] = useState(false);
  const { bulk } = list;
  const count = formatNumber(list.selected.length);
  const canApply = !bulk.needsValue || bulk.value.trim() !== '';
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-info-soft bg-info-soft p-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={onSms}>{TEXT.BULK_SMS(count)}</Button>
        <Button variant="ghost" onClick={list.clearSelection}>
          {TEXT.CLEAR_SELECTION}
        </Button>
      </div>
      <form
        className="grid grid-cols-[minmax(0,1fr)] items-end gap-3 sm:grid-cols-3"
        onSubmit={event => {
          event.preventDefault();
          if (bulk.action === 'delete') setIsConfirming(true);
          else bulk.run();
        }}
      >
        <SelectField
          label={TEXT.BULK_ACTION}
          options={ACTIONS.filter(
            value => list.canChangeOwner || value !== 'assign_owner'
          ).map(value => ({
            value,
            label: BULK_ACTION_LABELS[value],
          }))}
          value={bulk.action}
          onChange={event =>
            bulk.setAction(event.target.value as ContactBulkAction)
          }
        />
        <BulkValue list={list} />
        <div>
          <Button
            type="submit"
            variant={bulk.action === 'delete' ? 'danger' : 'primary'}
            disabled={!canApply}
            isBusy={bulk.isBusy}
          >
            {TEXT.BULK_APPLY}
          </Button>
        </div>
      </form>
      {bulk.error ? (
        <p role="alert" className="text-sm text-danger">
          {bulk.error}
        </p>
      ) : null}
      <ConfirmModal
        title={BULK_ACTION_LABELS.delete}
        message={TEXT.BULK_DELETE_CONFIRM(count)}
        confirmLabel={TEXT.DELETE}
        isOpen={isConfirming}
        isBusy={bulk.isBusy}
        error={bulk.error}
        onConfirm={() => {
          bulk.run();
          setIsConfirming(false);
        }}
        onClose={() => setIsConfirming(false)}
      />
    </div>
  );
}
