'use client';

import { CheckboxField, TextField } from '@/shared/components/base/Field';

import {
  LEAD_FORMS_TEXT as TEXT,
  WEEKDAY_OPTIONS,
} from '../constants/lead-forms-text';
import type { LeadFormBooking, UserOption } from '../hooks/types';

const MIN_MINUTES = 15;
const MAX_MINUTES = 180;
const MINUTES_STEP = 15;
const MAX_DAYS = 30;

const toggle = <T,>(list: T[], item: T, isOn: boolean): T[] =>
  isOn ? [...list, item] : list.filter(value => value !== item);

/** Who visitors book with, and the working hours they can pick from (25.05). */
export function BookingSettings({
  booking,
  users,
  onChange,
}: {
  booking: LeadFormBooking;
  users: UserOption[];
  onChange: (booking: LeadFormBooking) => void;
}) {
  const set = (changes: Partial<LeadFormBooking>) =>
    onChange({ ...booking, ...changes });
  return (
    <div className="flex flex-col gap-3 rounded-md border border-line p-3">
      <p className="text-xs text-muted">{TEXT.BOOKING_HINT}</p>
      <TextField
        label={TEXT.BOOKING_TITLE}
        required
        placeholder={TEXT.BOOKING_DEFAULT_TITLE}
        value={booking.title}
        onChange={event => set({ title: event.target.value })}
      />
      <fieldset className="flex flex-col gap-1">
        <legend className="text-sm font-bold">{TEXT.BOOKING_USERS}</legend>
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          {users.map(user => (
            <CheckboxField
              key={user.id}
              label={user.fullName}
              checked={booking.userIds.includes(user.id)}
              onChange={isOn =>
                set({ userIds: toggle(booking.userIds, user.id, isOn) })
              }
            />
          ))}
        </div>
      </fieldset>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <TextField
          label={TEXT.BOOKING_MINUTES}
          type="number"
          min={MIN_MINUTES}
          max={MAX_MINUTES}
          step={MINUTES_STEP}
          required
          value={booking.minutes}
          onChange={event => set({ minutes: Number(event.target.value) })}
        />
        <TextField
          label={TEXT.BOOKING_DAYS}
          type="number"
          min={1}
          max={MAX_DAYS}
          required
          value={booking.daysAhead}
          onChange={event => set({ daysAhead: Number(event.target.value) })}
        />
        <TextField
          label={TEXT.BOOKING_START}
          type="time"
          dir="ltr"
          required
          value={booking.dayStart}
          onChange={event => set({ dayStart: event.target.value })}
        />
        <TextField
          label={TEXT.BOOKING_END}
          type="time"
          dir="ltr"
          required
          value={booking.dayEnd}
          onChange={event => set({ dayEnd: event.target.value })}
        />
      </div>
      <fieldset className="flex flex-col gap-1">
        <legend className="text-sm font-bold">
          {TEXT.BOOKING_DAYS_OF_WEEK}
        </legend>
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          {WEEKDAY_OPTIONS.map(day => (
            <CheckboxField
              key={day.value}
              label={day.label}
              checked={booking.weekdays.includes(day.value)}
              onChange={isOn =>
                set({ weekdays: toggle(booking.weekdays, day.value, isOn) })
              }
            />
          ))}
        </div>
      </fieldset>
    </div>
  );
}
