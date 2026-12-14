'use client';

import { CheckboxField, TextField } from '@/shared/components/base/Field';

import {
  BOOKING_LINKS_TEXT as TEXT,
  WEEK_ORDER,
  WEEKDAY_LABELS,
} from '../constants/booking-links-text';
import type { BookingLinkHours } from '../hooks/types';

const DAYS_MAX = 60;

interface HoursFieldProps {
  hours: BookingLinkHours;
  onChange: (hours: BookingLinkHours) => void;
}

/** Working days and hours the site may offer, in Tehran time. */
export function HoursField({ hours, onChange }: HoursFieldProps) {
  const toggle = (day: number, isOn: boolean) =>
    onChange({
      ...hours,
      weekdays: isOn
        ? [...hours.weekdays, day]
        : hours.weekdays.filter(other => other !== day),
    });
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="text-sm font-bold">{TEXT.HOURS}</legend>
      <div
        role="group"
        aria-label={TEXT.WEEKDAYS}
        className="flex flex-wrap gap-x-4 gap-y-1"
      >
        {WEEK_ORDER.map(day => (
          <CheckboxField
            key={day}
            label={WEEKDAY_LABELS[day]}
            checked={hours.weekdays.includes(day)}
            onChange={isOn => toggle(day, isOn)}
          />
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <TextField
          label={TEXT.DAY_START}
          type="time"
          required
          value={hours.dayStart}
          onChange={event =>
            onChange({ ...hours, dayStart: event.target.value })
          }
        />
        <TextField
          label={TEXT.DAY_END}
          type="time"
          required
          value={hours.dayEnd}
          onChange={event => onChange({ ...hours, dayEnd: event.target.value })}
        />
        <TextField
          label={TEXT.DAYS_AHEAD}
          type="number"
          min={1}
          max={DAYS_MAX}
          required
          value={String(hours.daysAhead)}
          onChange={event =>
            onChange({ ...hours, daysAhead: Number(event.target.value) })
          }
        />
      </div>
    </fieldset>
  );
}
