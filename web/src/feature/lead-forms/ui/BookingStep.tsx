'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { ErrorNote } from '@/shared/components/base/StateViews';

import { PUBLIC_FORM_TEXT as TEXT } from '../constants/lead-forms-text';
import type { LeadFormSlot } from '../hooks/types';

/** Working hours are set in Tehran time, so slots show in it wherever the visitor is. */
const TIME_ZONE = 'Asia/Tehran';
const dayFormat = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  timeZone: TIME_ZONE,
});
const timeFormat = new Intl.DateTimeFormat('fa-IR', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
  timeZone: TIME_ZONE,
});
const formatTime = (value: string) => timeFormat.format(new Date(value));

const byDay = (slots: LeadFormSlot[]) => {
  const days = new Map<string, LeadFormSlot[]>();
  for (const slot of slots) {
    const day = dayFormat.format(new Date(slot.startsAt));
    days.set(day, [...(days.get(day) ?? []), slot]);
  }
  return [...days.entries()];
};

/** The visitor picks a free time of the staff for a sales meeting (25.05). */
export function BookingStep(props: {
  minutes: number;
  slots: LeadFormSlot[];
  isLoading: boolean;
  loadError?: string;
  isBooking: boolean;
  error?: string;
  onBook: (startsAt: string) => void;
}) {
  const [chosen, setChosen] = useState('');
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (chosen) props.onBook(chosen);
  };

  if (props.isLoading) {
    return <p className="text-sm text-muted">{TEXT.SLOTS_LOADING}</p>;
  }
  if (props.loadError) return <ErrorNote text={props.loadError} />;
  if (!props.slots.length) {
    return (
      <p role="status" className="text-sm">
        {TEXT.NO_SLOTS}
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <h2 className="text-base font-bold">{TEXT.BOOKING_TITLE}</h2>
      <p className="text-sm text-muted">{TEXT.BOOKING_HINT(props.minutes)}</p>
      {byDay(props.slots).map(([day, slots]) => (
        <fieldset key={day} className="flex flex-col gap-2">
          <legend className="text-sm font-bold">{day}</legend>
          <div className="flex flex-wrap gap-2">
            {slots.map(slot => (
              <label
                key={slot.startsAt}
                className="flex min-h-9 cursor-pointer items-center gap-2 rounded-md border border-line px-3 text-sm has-checked:border-accent has-checked:bg-page"
              >
                <input
                  type="radio"
                  name="slot"
                  value={slot.startsAt}
                  checked={chosen === slot.startsAt}
                  onChange={() => setChosen(slot.startsAt)}
                  required
                />
                {formatTime(slot.startsAt)}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      {props.error ? <ErrorNote text={props.error} /> : null}
      <Button type="submit" isBusy={props.isBooking} disabled={!chosen}>
        {TEXT.BOOK}
      </Button>
    </form>
  );
}
