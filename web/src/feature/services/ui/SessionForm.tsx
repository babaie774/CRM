'use client';

import { useState, type FormEvent } from 'react';

import { SelectField, TextField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import type { MutationState } from '@/shared/hooks/mutation-state';

import {
  SERVICES_TEXT as TEXT,
  SESSION_STATUS_LABELS,
} from '../constants/services-text';
import type {
  GroupSessionDetail,
  GroupSessionStatus,
  SaveGroupSessionInput,
} from '../hooks/types';

import { toIso, toLocalInput } from './services-ui';

const STATUS_OPTIONS = Object.entries(SESSION_STATUS_LABELS).map(
  ([value, label]) => ({ value, label })
);
const isStatus = (value: string): value is GroupSessionStatus =>
  value in SESSION_STATUS_LABELS;

export function SessionForm({
  session,
  save,
  onDone,
}: {
  session: GroupSessionDetail | null;
  save: MutationState<
    { id?: string; body: SaveGroupSessionInput },
    GroupSessionDetail
  >;
  onDone: (session: GroupSessionDetail) => void;
}) {
  const [title, setTitle] = useState(session?.title ?? '');
  const [startsAt, setStartsAt] = useState(
    session ? toLocalInput(session.startsAt) : ''
  );
  const [endsAt, setEndsAt] = useState(
    session ? toLocalInput(session.endsAt) : ''
  );
  const [capacity, setCapacity] = useState(String(session?.capacity ?? 20));
  const [place, setPlace] = useState(session?.place ?? '');
  const [status, setStatus] = useState<GroupSessionStatus>(
    session?.status ?? 'scheduled'
  );

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    save.run(
      {
        id: session?.id,
        body: {
          title: title.trim(),
          startsAt: toIso(startsAt) ?? '',
          endsAt: toIso(endsAt) ?? '',
          capacity: Number(capacity),
          place: place.trim() || undefined,
          status: session ? status : undefined,
        },
      },
      onDone
    );
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <TextField
        label={TEXT.TITLE_FIELD}
        required
        value={title}
        onChange={event => setTitle(event.target.value)}
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <TextField
          label={TEXT.STARTS}
          type="datetime-local"
          dir="ltr"
          required
          value={startsAt}
          onChange={event => setStartsAt(event.target.value)}
        />
        <TextField
          label={TEXT.ENDS}
          type="datetime-local"
          dir="ltr"
          required
          value={endsAt}
          onChange={event => setEndsAt(event.target.value)}
        />
        <TextField
          label={TEXT.CAPACITY}
          type="number"
          min={1}
          required
          value={capacity}
          onChange={event => setCapacity(event.target.value)}
        />
        <TextField
          label={TEXT.PLACE}
          value={place}
          onChange={event => setPlace(event.target.value)}
        />
      </div>
      {session ? (
        <SelectField
          label={TEXT.STATUS}
          options={STATUS_OPTIONS}
          value={status}
          onChange={event => {
            if (isStatus(event.target.value)) setStatus(event.target.value);
          }}
        />
      ) : null}
      <FormFooter label={TEXT.SAVE} isSaving={save.isBusy} error={save.error} />
    </form>
  );
}
