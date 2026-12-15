'use client';

import { COMMON_TEXT } from '@/shared/constants/common-text';
import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { SelectField, TextField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { Panel } from '@/shared/components/base/Panel';
import { SearchSelect } from '@/shared/components/base/SearchSelect';
import { EmptyState } from '@/shared/components/base/StateViews';
import { useContactOptions } from '@/shared/hooks/useContactOptions';
import { formatDateTime } from '@/shared/utils/format';

import {
  CLINIC_TEXT as TEXT,
  WAITLIST_STATUS_LABELS,
} from '../constants/clinic-text';
import type { ClinicBookingsPageState } from '../hooks/useClinicBookings';

/** Patients who want an earlier time; a freed slot is offered to them (25.11). */
export function WaitlistPanel({ page }: { page: ClinicBookingsPageState }) {
  const contacts = useContactOptions();
  const [doctor, setDoctor] = useState('');
  const [service, setService] = useState('');
  const [note, setNote] = useState('');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!contacts.selected) return;
    page.addWaitlist.run(
      {
        contactId: contacts.selected.value,
        doctorUserId: doctor || undefined,
        serviceId: service || undefined,
        note: note.trim() || undefined,
      },
      () => {
        contacts.setSelected(null);
        setNote('');
      }
    );
  };

  return (
    <Panel title={TEXT.WAITLIST}>
      <div className="flex flex-col gap-4">
        {page.waitlist.length === 0 ? (
          <EmptyState text={TEXT.WAITLIST_EMPTY} />
        ) : (
          <ul className="divide-y divide-line text-sm">
            {page.waitlist.map(row => (
              <li
                key={row.id}
                className="flex items-start justify-between gap-2 py-2"
              >
                <span className="flex flex-col">
                  <strong>{row.contactName}</strong>
                  <span className="text-xs text-muted">
                    {row.doctorName ?? TEXT.ANY}
                    {COMMON_TEXT.LIST_SEPARATOR}
                    {row.serviceName ?? TEXT.ANY}
                  </span>
                  <span className="text-xs text-muted">
                    {row.offeredStartsAt
                      ? TEXT.OFFERED_AT(formatDateTime(row.offeredStartsAt))
                      : WAITLIST_STATUS_LABELS[row.status]}
                  </span>
                </span>
                <Button
                  variant="ghost"
                  isBusy={page.removeWaitlist.isBusy}
                  onClick={() => page.removeWaitlist.run(row.id)}
                >
                  {TEXT.REMOVE}
                </Button>
              </li>
            ))}
          </ul>
        )}
        <form onSubmit={submit} className="flex flex-col gap-3">
          <SearchSelect
            label={TEXT.PATIENT}
            options={contacts.options}
            selected={contacts.selected}
            emptyText={TEXT.NO_CONTACT}
            onSearch={contacts.setSearch}
            onSelect={contacts.setSelected}
          />
          <SelectField
            label={TEXT.DOCTOR}
            placeholder={TEXT.ANY}
            options={page.staff.doctors}
            value={doctor}
            onChange={event => setDoctor(event.target.value)}
          />
          <SelectField
            label={TEXT.SERVICE}
            placeholder={TEXT.ANY}
            options={page.staff.serviceOptions}
            value={service}
            onChange={event => setService(event.target.value)}
          />
          <TextField
            label={TEXT.NOTE_PLAIN}
            value={note}
            onChange={event => setNote(event.target.value)}
          />
          <FormFooter
            label={TEXT.WAITLIST_ADD}
            isSaving={page.addWaitlist.isBusy}
            error={page.addWaitlist.error}
          />
        </form>
      </div>
    </Panel>
  );
}
