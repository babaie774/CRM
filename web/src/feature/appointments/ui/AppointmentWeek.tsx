'use client';

import Link from 'next/link';
import { useState } from 'react';

import type { Appointment } from '../hooks/types';
import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { SelectField } from '@/shared/components/base/Field';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';
import { formatTime, formatWeekday } from '@/shared/utils/format';

import {
  APPOINTMENTS_TEXT,
  STATUS_LABELS,
  STATUS_TONES,
} from '../constants/appointments-text';
import { useAppointmentWeek } from '../hooks/useAppointmentWeek';

import { AppointmentForm } from './AppointmentForm';

export function AppointmentWeek() {
  const week = useAppointmentWeek();
  const [isCreating, setIsCreating] = useState(false);

  const actions = (item: Appointment) => {
    const isActive = item.status === 'booked' || item.status === 'confirmed';
    if (!isActive) return null;
    return (
      <span className="flex flex-wrap gap-2">
        {week.hasStarted(item) ? (
          <>
            <Button
              variant="secondary"
              disabled={week.isBusy}
              onClick={() => week.changeStatus(item.id, 'attended')}
            >
              {APPOINTMENTS_TEXT.ATTENDED}
            </Button>
            <Button
              variant="secondary"
              disabled={week.isBusy}
              onClick={() => week.changeStatus(item.id, 'no_show')}
            >
              {APPOINTMENTS_TEXT.NO_SHOW}
            </Button>
          </>
        ) : null}
        {item.status === 'booked' ? (
          <Button
            variant="secondary"
            disabled={week.isBusy}
            onClick={() => week.changeStatus(item.id, 'confirmed')}
          >
            {APPOINTMENTS_TEXT.CONFIRM}
          </Button>
        ) : null}
        <Button
          variant="secondary"
          disabled={week.isBusy}
          onClick={() => week.changeStatus(item.id, 'cancelled')}
        >
          {APPOINTMENTS_TEXT.CANCEL}
        </Button>
      </span>
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={APPOINTMENTS_TEXT.TITLE}
        actions={
          <Button onClick={() => setIsCreating(true)}>
            {APPOINTMENTS_TEXT.NEW}
          </Button>
        }
      />
      <div className="flex flex-wrap items-end justify-between gap-3 rounded-lg border border-line bg-surface p-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            onClick={() => week.setOffset(week.offset - 1)}
          >
            {APPOINTMENTS_TEXT.PREVIOUS_WEEK}
          </Button>
          <Button variant="secondary" onClick={() => week.setOffset(0)}>
            {APPOINTMENTS_TEXT.THIS_WEEK}
          </Button>
          <Button
            variant="secondary"
            onClick={() => week.setOffset(week.offset + 1)}
          >
            {APPOINTMENTS_TEXT.NEXT_WEEK}
          </Button>
          <span className="text-sm text-muted">
            {APPOINTMENTS_TEXT.WEEK_OF(
              formatWeekday(week.weekStart),
              formatWeekday(week.weekEnd)
            )}
          </span>
        </div>
        <div className="w-full sm:w-60">
          <SelectField
            label={APPOINTMENTS_TEXT.PROVIDER}
            options={[
              { value: '', label: APPOINTMENTS_TEXT.ALL_PROVIDERS },
              ...week.providers,
            ]}
            value={week.providerUserId}
            onChange={event => week.setProvider(event.target.value)}
          />
        </div>
      </div>
      {week.isLoading ? <LoadingRows /> : null}
      {week.hasError ? <ErrorNote text={APPOINTMENTS_TEXT.LOAD_ERROR} /> : null}
      {week.actionError ? <ErrorNote text={week.actionError} /> : null}
      <div className="flex flex-col gap-3">
        {week.days.map(day => (
          <section
            key={day.date.toISOString()}
            className="rounded-lg border border-line bg-surface"
          >
            <h2 className="border-b border-line px-4 py-2 text-sm font-bold">
              {formatWeekday(day.date)}
            </h2>
            {day.items.length === 0 ? (
              <p className="px-4 py-3 text-xs text-muted">
                {APPOINTMENTS_TEXT.EMPTY_DAY}
              </p>
            ) : (
              <ul className="divide-y divide-line">
                {day.items.map(item => (
                  <li
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="flex flex-wrap items-center gap-2 text-sm font-bold">
                        <span dir="ltr">
                          {`${formatTime(item.startsAt)} – ${formatTime(item.endsAt)}`}
                        </span>
                        <span>{item.title}</span>
                        <Chip
                          label={STATUS_LABELS[item.status]}
                          tone={STATUS_TONES[item.status]}
                        />
                      </p>
                      <p className="mt-1 flex flex-wrap gap-x-3 text-xs text-muted">
                        {item.contactId ? (
                          <Link
                            href={`/contacts/${item.contactId}`}
                            className="inline-flex min-h-6 items-center hover:underline"
                          >
                            {item.contactName}
                          </Link>
                        ) : (
                          <span>{APPOINTMENTS_TEXT.NO_CONTACT}</span>
                        )}
                        <span>{item.providerName}</span>
                        {item.location ? <span>{item.location}</span> : null}
                        {item.reminderSentAt ? (
                          <span>{APPOINTMENTS_TEXT.REMINDER_SENT}</span>
                        ) : null}
                      </p>
                    </div>
                    {actions(item)}
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
      <Modal
        title={APPOINTMENTS_TEXT.NEW}
        isOpen={isCreating}
        onClose={() => setIsCreating(false)}
      >
        <AppointmentForm
          providers={week.providers}
          contacts={week.contacts}
          isSaving={week.isSaving}
          error={week.saveError}
          onSubmit={input => week.create(input, () => setIsCreating(false))}
        />
      </Modal>
    </div>
  );
}
