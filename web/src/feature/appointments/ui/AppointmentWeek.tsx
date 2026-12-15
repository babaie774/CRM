'use client';

import { useState } from 'react';

import type { Appointment } from '../hooks/types';
import { Button } from '@/shared/components/base/Button';
import { ConfirmModal } from '@/shared/components/base/ConfirmModal';
import { SelectField } from '@/shared/components/base/Field';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';
import { formatWeekday } from '@/shared/utils/format';

import { APPOINTMENTS_TEXT } from '../constants/appointments-text';
import { toFormInput, useAppointmentWeek } from '../hooks/useAppointmentWeek';

import { AppointmentForm } from './AppointmentForm';
import { AppointmentActions } from './AppointmentActions';
import { AppointmentItem } from './AppointmentItem';

export function AppointmentWeek() {
  const week = useAppointmentWeek();
  const [isCreating, setIsCreating] = useState(false);
  const [editing, setEditing] = useState<Appointment | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  const startEdit = (item: Appointment) => {
    week.contacts.setSelected(
      item.contactId
        ? { value: item.contactId, label: item.contactName ?? '—' }
        : null
    );
    setEditing(item);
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
                  <AppointmentItem
                    key={item.id}
                    item={item}
                    actions={
                      <AppointmentActions
                        item={item}
                        week={week}
                        onEdit={() => startEdit(item)}
                        onDelete={() => setDeleting(item.id)}
                      />
                    }
                  />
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
      <Modal
        title={APPOINTMENTS_TEXT.EDIT}
        isOpen={editing !== null}
        onClose={() => setEditing(null)}
      >
        {editing ? (
          <AppointmentForm
            key={editing.id}
            initial={toFormInput(editing)}
            providers={week.providers}
            contacts={week.contacts}
            isSaving={week.isSaving}
            error={week.saveError}
            onSubmit={input =>
              week.create(input, () => setEditing(null), editing.id)
            }
          />
        ) : null}
      </Modal>
      <ConfirmModal
        title={APPOINTMENTS_TEXT.DELETE}
        message={APPOINTMENTS_TEXT.DELETE_CONFIRM}
        confirmLabel={APPOINTMENTS_TEXT.DELETE}
        isOpen={deleting !== null}
        isBusy={week.remove.isBusy}
        error={week.remove.error}
        onConfirm={() =>
          deleting && week.remove.run(deleting, () => setDeleting(null))
        }
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}
