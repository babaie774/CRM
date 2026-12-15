'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import {
  CheckboxField,
  SelectField,
  TextField,
} from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Panel } from '@/shared/components/base/Panel';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatTime } from '@/shared/utils/format';

import {
  EXT_TEXT as TEXT,
  listSeparator,
  RESOURCE_KIND_LABELS,
} from '../constants/ext-text';
import type { ResourceKind } from '../hooks/types';
import { useBookingsPage } from '../hooks/useBookings';

import { ErrorLine, Hint } from './ext-ui';

const KIND_OPTIONS = Object.entries(RESOURCE_KIND_LABELS).map(
  ([value, label]) => ({ value, label })
);

const atTime = (day: string, time: string) =>
  new Date(`${day}T${time}:00`).toISOString();

/** Day view of shared rooms, devices and people, with clash-free booking (24.10). */
export function BookingsPage() {
  const page = useBookingsPage();
  const [isBooking, setBooking] = useState(false);
  const [isAddingResource, setAddingResource] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const nameOf = (id: string) =>
    page.resources.find(resource => resource.id === id)?.name ?? id;
  const active = page.resources.filter(resource => resource.isActive);

  const submitBooking = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const notes = String(form.get('notes') ?? '').trim();
    page.create.run(
      {
        title: String(form.get('title') ?? '').trim(),
        startsAt: atTime(page.day, String(form.get('starts'))),
        endsAt: atTime(page.day, String(form.get('ends'))),
        resourceIds: picked,
        notes: notes || undefined,
      },
      () => {
        setBooking(false);
        setPicked([]);
      }
    );
  };

  const submitResource = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    page.saveResource.run(
      {
        body: {
          name: String(form.get('name') ?? '').trim(),
          kind: String(form.get('kind')) as ResourceKind,
          userId: null,
          isActive: true,
        },
      },
      () => setAddingResource(false)
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={TEXT.BOOKINGS_TITLE}
        actions={
          <>
            {page.isManager ? (
              <Button
                variant="secondary"
                onClick={() => setAddingResource(true)}
              >
                {TEXT.NEW_RESOURCE}
              </Button>
            ) : null}
            {active.length > 0 ? (
              <Button onClick={() => setBooking(true)}>
                {TEXT.NEW_BOOKING}
              </Button>
            ) : null}
          </>
        }
      />
      <Hint>{TEXT.BOOKINGS_HINT}</Hint>
      <div className="max-w-xs">
        <TextField
          label={TEXT.DAY}
          type="date"
          value={page.day}
          onChange={event => page.setDay(event.target.value)}
        />
      </div>
      {page.isLoading ? <LoadingRows /> : null}
      {page.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Panel title={TEXT.DAY_BOOKINGS}>
          {!page.isLoading && page.bookings.length === 0 ? (
            <EmptyState text={TEXT.NO_BOOKINGS} />
          ) : null}
          <ul className="divide-y divide-line text-sm">
            {page.bookings.map(booking => (
              <li
                key={booking.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2"
              >
                <span className="flex flex-col">
                  <span className="font-bold">
                    {formatTime(booking.startsAt)} –{' '}
                    {formatTime(booking.endsAt)} · {booking.title}
                  </span>
                  <span className="text-muted">
                    {booking.resourceIds.map(nameOf).join(listSeparator())}
                  </span>
                </span>
                {booking.status === 'cancelled' ? (
                  <Chip label={TEXT.CANCELLED} />
                ) : page.isManager || booking.createdBy === page.myId ? (
                  <Button
                    variant="ghost"
                    isBusy={page.cancel.isBusy}
                    onClick={() => page.cancel.run(booking.id)}
                  >
                    {TEXT.CANCEL_BOOKING}
                  </Button>
                ) : null}
              </li>
            ))}
          </ul>
          <ErrorLine text={page.cancel.error} />
        </Panel>
        <Panel title={TEXT.RESOURCES}>
          {!page.isLoading && page.resources.length === 0 ? (
            <EmptyState text={TEXT.NO_RESOURCES} />
          ) : null}
          <ul className="flex flex-col gap-2 text-sm">
            {page.resources.map(resource => (
              <li key={resource.id} className="flex items-center gap-2">
                <span className="font-bold">{resource.name}</span>
                <Chip label={RESOURCE_KIND_LABELS[resource.kind]} />
                {!resource.isActive ? (
                  <Chip label={TEXT.INACTIVE} tone="warn" />
                ) : null}
              </li>
            ))}
          </ul>
        </Panel>
      </div>
      <Modal
        title={TEXT.NEW_BOOKING}
        isOpen={isBooking}
        onClose={() => setBooking(false)}
      >
        <form onSubmit={submitBooking} className="flex flex-col gap-3">
          <TextField name="title" label={TEXT.TITLE} required />
          <div className="grid grid-cols-2 gap-3">
            <TextField name="starts" label={TEXT.STARTS} type="time" required />
            <TextField name="ends" label={TEXT.ENDS} type="time" required />
          </div>
          <fieldset className="flex flex-col gap-1">
            <legend className="mb-1 text-sm font-bold">{TEXT.RESOURCES}</legend>
            {active.map(resource => (
              <CheckboxField
                key={resource.id}
                label={resource.name}
                checked={picked.includes(resource.id)}
                onChange={isOn =>
                  setPicked(current =>
                    isOn
                      ? [...current, resource.id]
                      : current.filter(id => id !== resource.id)
                  )
                }
              />
            ))}
          </fieldset>
          <TextField name="notes" label={TEXT.NOTE} />
          <FormFooter
            label={TEXT.BOOK}
            isSaving={page.create.isBusy}
            error={page.create.error}
          />
        </form>
      </Modal>
      <Modal
        title={TEXT.NEW_RESOURCE}
        isOpen={isAddingResource}
        onClose={() => setAddingResource(false)}
      >
        <form onSubmit={submitResource} className="flex flex-col gap-3">
          <TextField name="name" label={TEXT.NAME} required />
          <SelectField name="kind" label={TEXT.KIND} options={KIND_OPTIONS} />
          <FormFooter
            label={TEXT.SAVE}
            isSaving={page.saveResource.isBusy}
            error={page.saveResource.error}
          />
        </form>
      </Modal>
    </div>
  );
}
