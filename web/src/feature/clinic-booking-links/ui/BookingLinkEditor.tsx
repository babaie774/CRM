'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import {
  CheckboxField,
  SelectField,
  TextField,
} from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { Panel } from '@/shared/components/base/Panel';

import {
  KIND_LABELS,
  BOOKING_LINKS_TEXT as TEXT,
} from '../constants/booking-links-text';
import type { BookingLink, BookingLinkKind } from '../hooks/types';
import type { BookingLinksState } from '../hooks/useBookingLinks';

import { DoctorsField } from './DoctorsField';
import { HoursField } from './HoursField';

const KIND_OPTIONS = Object.entries(KIND_LABELS).map(([value, label]) => ({
  value,
  label,
}));
const NAME_MAX = 80;
const SECRET_MAX = 500;
const DEFAULT_HOURS = {
  weekdays: [6, 0, 1, 2, 3],
  dayStart: '09:00',
  dayEnd: '17:00',
  daysAhead: 14,
};

interface EditorProps {
  link: BookingLink | null;
  page: BookingLinksState;
  onDone: () => void;
}

/** A new or changed booking link; an empty secret keeps the saved one. */
export function BookingLinkEditor({ link, page, onDone }: EditorProps) {
  const [name, setName] = useState(link?.name ?? '');
  const [kind, setKind] = useState<BookingLinkKind>(link?.kind ?? 'paziresh24');
  const [isActive, setIsActive] = useState(link?.isActive ?? true);
  const [serviceId, setServiceId] = useState(link?.serviceId ?? '');
  const [doctors, setDoctors] = useState(
    link?.doctors ?? [{ ref: '', userId: '' }]
  );
  const [hours, setHours] = useState(link?.hours ?? DEFAULT_HOURS);
  const [secret, setSecret] = useState('');

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    page.save.run(
      {
        id: link?.id,
        body: {
          name: name.trim(),
          kind,
          isActive,
          serviceId,
          doctors: doctors.map(doctor => ({
            ...doctor,
            ref: doctor.ref.trim(),
          })),
          hours,
          sharedSecret: secret.trim() || undefined,
        },
      },
      onDone
    );
  };

  return (
    <Panel title={link ? link.name : TEXT.NEW}>
      <form onSubmit={onSubmit} className="flex flex-col gap-3">
        <div className="grid gap-3 sm:grid-cols-3">
          <TextField
            label={TEXT.NAME}
            required
            maxLength={NAME_MAX}
            value={name}
            onChange={event => setName(event.target.value)}
          />
          <SelectField
            label={TEXT.KIND}
            options={KIND_OPTIONS}
            value={kind}
            onChange={event => setKind(event.target.value as BookingLinkKind)}
          />
          <SelectField
            label={TEXT.SERVICE}
            options={page.services}
            placeholder=""
            required
            value={serviceId}
            onChange={event => setServiceId(event.target.value)}
          />
        </div>
        <p className="text-sm text-muted">{TEXT.SERVICE_HINT}</p>
        <DoctorsField
          doctors={doctors}
          options={page.doctors}
          onChange={setDoctors}
        />
        <HoursField hours={hours} onChange={setHours} />
        <TextField
          label={TEXT.SECRET}
          hint={link?.hasSharedSecret ? TEXT.SAVED_SECRET : undefined}
          type="password"
          autoComplete="new-password"
          dir="ltr"
          required={!link}
          minLength={16}
          maxLength={SECRET_MAX}
          value={secret}
          onChange={event => setSecret(event.target.value)}
        />
        <CheckboxField
          label={TEXT.IS_ACTIVE}
          checked={isActive}
          onChange={setIsActive}
        />
        <FormFooter
          label={TEXT.SAVE}
          isSaving={page.save.isBusy}
          error={page.save.error}
        />
        <div className="flex justify-end">
          <Button variant="secondary" onClick={onDone}>
            {TEXT.CANCEL}
          </Button>
        </div>
      </form>
    </Panel>
  );
}
