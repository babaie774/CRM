'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { SelectField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Panel } from '@/shared/components/base/Panel';
import { SearchSelect } from '@/shared/components/base/SearchSelect';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatDateTime } from '@/shared/utils/format';

import {
  ATTENDANCE_LABELS,
  SERVICE_PATHS,
  SERVICES_TEXT as TEXT,
  SESSION_STATUS_LABELS,
} from '../constants/services-text';
import { useGroupSession } from '../hooks/useGroupSessions';
import type { AttendanceStatus } from '../hooks/types';

import { SessionForm } from './SessionForm';
import { ErrorLine, linkClass } from './services-ui';

const ATTENDANCE_OPTIONS = Object.entries(ATTENDANCE_LABELS).map(
  ([value, label]) => ({ value, label })
);
const isAttendance = (value: string): value is AttendanceStatus =>
  value in ATTENDANCE_LABELS;

/** One group session: who is booked, who came, and what is left of each credit. */
export function GroupSessionPage({ id }: { id: string }) {
  const page = useGroupSession(id);
  const [isEditing, setEditing] = useState(false);
  const [creditId, setCreditId] = useState('');
  const session = page.session;
  if (page.isLoading) return <LoadingRows />;
  if (page.hasError || !session) return <ErrorNote text={TEXT.LOAD_ERROR} />;
  const isFull = session.attendees.length >= session.capacity;

  const add = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const contact = page.contacts.selected;
    if (!contact) return;
    page.attendee.run(
      {
        sessionId: id,
        action: 'add',
        contactId: contact.value,
        creditId: creditId || undefined,
      },
      () => {
        page.contacts.setSelected(null);
        setCreditId('');
      }
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={session.title}
        actions={
          <Button variant="secondary" onClick={() => setEditing(true)}>
            {TEXT.EDIT_SESSION}
          </Button>
        }
      />
      <p className="flex flex-wrap gap-x-4 text-sm">
        <Chip label={SESSION_STATUS_LABELS[session.status]} />
        <span>
          {formatDateTime(session.startsAt)} — {formatDateTime(session.endsAt)}
        </span>
        {session.place ? <span>{session.place}</span> : null}
        <span>{TEXT.BOOKED(session.booked, session.capacity)}</span>
        <span>{TEXT.PRESENT(session.present)}</span>
      </p>
      <Panel title={TEXT.ATTENDEES}>
        {session.attendees.length === 0 ? (
          <EmptyState text={TEXT.NO_ATTENDEES} />
        ) : null}
        <ul className="flex flex-col divide-y divide-line">
          {session.attendees.map(row => (
            <li
              key={row.id}
              className="flex flex-wrap items-end justify-between gap-3 py-2"
            >
              <div className="flex flex-col text-sm">
                <Link
                  href={SERVICE_PATHS.contact(row.contactId)}
                  className={linkClass}
                >
                  {row.contactName ?? ''}
                </Link>
                <span className="text-muted">
                  {row.creditTitle
                    ? `${row.creditTitle} · ${TEXT.CREDIT_LEFT(row.creditLeft ?? 0)}`
                    : TEXT.NO_CREDIT}
                </span>
              </div>
              <div className="flex items-end gap-2">
                <div className="w-40">
                  <SelectField
                    label={`${TEXT.ATTENDANCE} (${row.contactName ?? ''})`}
                    options={ATTENDANCE_OPTIONS}
                    value={row.status}
                    onChange={event => {
                      if (isAttendance(event.target.value)) {
                        page.attendee.run({
                          sessionId: id,
                          action: 'status',
                          attendeeId: row.id,
                          status: event.target.value,
                        });
                      }
                    }}
                  />
                </div>
                <Button
                  variant="ghost"
                  aria-label={`${TEXT.REMOVE} ${row.contactName ?? ''}`}
                  onClick={() =>
                    page.attendee.run({
                      sessionId: id,
                      action: 'remove',
                      attendeeId: row.id,
                    })
                  }
                >
                  {TEXT.REMOVE}
                </Button>
              </div>
            </li>
          ))}
        </ul>
        <ErrorLine text={page.attendee.error} />
      </Panel>
      {!isFull && session.status !== 'cancelled' ? (
        <Panel title={TEXT.ADD_ATTENDEE}>
          <form onSubmit={add} className="flex flex-col gap-3">
            <SearchSelect
              label={TEXT.CONTACT}
              options={page.contacts.options}
              selected={page.contacts.selected}
              emptyText={TEXT.NO_CONTACTS}
              onSearch={page.contacts.setSearch}
              onSelect={page.contacts.setSelected}
            />
            {page.credits.length > 0 ? (
              <SelectField
                label={TEXT.CREDIT}
                placeholder={TEXT.NO_CREDIT}
                options={page.credits.map(credit => ({
                  value: credit.id,
                  label: `${credit.title} · ${TEXT.CREDIT_LEFT(credit.total - credit.used)}`,
                }))}
                value={creditId}
                onChange={event => setCreditId(event.target.value)}
              />
            ) : null}
            <FormFooter
              label={TEXT.ADD_ATTENDEE}
              isSaving={page.attendee.isBusy}
            />
          </form>
        </Panel>
      ) : null}
      <Modal
        title={TEXT.EDIT_SESSION}
        isOpen={isEditing}
        onClose={() => setEditing(false)}
      >
        <SessionForm
          session={session}
          save={page.save}
          onDone={() => setEditing(false)}
        />
      </Modal>
    </div>
  );
}
