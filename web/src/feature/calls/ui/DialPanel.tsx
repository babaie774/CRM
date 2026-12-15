'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { TextField } from '@/shared/components/base/Field';
import { Panel } from '@/shared/components/base/Panel';
import { SearchSelect } from '@/shared/components/base/SearchSelect';
import { useContactOptions } from '@/shared/hooks/useContactOptions';

import { CALLS_TEXT as TEXT } from '../constants/calls-text';
import { useDial } from '../hooks/useCalls';

/** Click to call: the user's extension rings first, then the number. */
export function DialPanel() {
  const dial = useDial();
  const contacts = useContactOptions();
  const [number, setNumber] = useState('');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    dial.run(
      contacts.selected
        ? { contactId: contacts.selected.value }
        : { number: number.trim() }
    );
  };

  return (
    <Panel title={TEXT.DIAL}>
      <form
        onSubmit={submit}
        className="grid items-end gap-3 md:grid-cols-[1fr_1fr_auto]"
      >
        <TextField
          label={TEXT.DIAL_NUMBER}
          inputMode="tel"
          dir="ltr"
          disabled={Boolean(contacts.selected)}
          value={number}
          onChange={event => setNumber(event.target.value)}
        />
        <SearchSelect
          label={TEXT.DIAL_CONTACT}
          options={contacts.options}
          selected={contacts.selected}
          emptyText={TEXT.NO_CONTACT}
          onSearch={contacts.setSearch}
          onSelect={contacts.setSelected}
        />
        <Button
          type="submit"
          isBusy={dial.isBusy}
          disabled={!contacts.selected && !number.trim()}
        >
          {TEXT.CALL}
        </Button>
      </form>
      {dial.error ? (
        <p role="alert" className="mt-3 text-sm text-danger">
          {dial.error}
        </p>
      ) : null}
      {dial.isSent ? (
        <p role="status" className="mt-3 text-sm text-good">
          {TEXT.DIAL_SENT}
        </p>
      ) : null}
    </Panel>
  );
}
