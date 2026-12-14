'use client';

import { Button } from '@/shared/components/base/Button';
import {
  SelectField,
  type SelectOption,
  TextField,
} from '@/shared/components/base/Field';
import { formatNumber } from '@/shared/utils/format';

import { BOOKING_LINKS_TEXT as TEXT } from '../constants/booking-links-text';
import type { BookingLinkDoctor } from '../hooks/types';

const REF_MAX = 80;
const DOCTORS_MAX = 50;

interface DoctorsFieldProps {
  doctors: BookingLinkDoctor[];
  options: SelectOption[];
  onChange: (doctors: BookingLinkDoctor[]) => void;
}

/** Which clinic doctor each id on the booking site is. */
export function DoctorsField({
  doctors,
  options,
  onChange,
}: DoctorsFieldProps) {
  const update = (index: number, patch: Partial<BookingLinkDoctor>) =>
    onChange(
      doctors.map((doctor, at) =>
        at === index ? { ...doctor, ...patch } : doctor
      )
    );
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="text-sm font-bold">{TEXT.DOCTORS}</legend>
      {doctors.map((doctor, index) => (
        <div
          key={index}
          role="group"
          aria-label={TEXT.DOCTOR_ROW(formatNumber(index + 1))}
          className="grid items-end gap-2 sm:grid-cols-[1fr_1fr_auto]"
        >
          <SelectField
            label={TEXT.DOCTOR}
            options={options}
            placeholder=""
            required
            value={doctor.userId}
            onChange={event => update(index, { userId: event.target.value })}
          />
          <TextField
            label={TEXT.DOCTOR_REF}
            dir="ltr"
            required
            maxLength={REF_MAX}
            value={doctor.ref}
            onChange={event => update(index, { ref: event.target.value })}
          />
          {doctors.length > 1 ? (
            <Button
              variant="secondary"
              onClick={() => onChange(doctors.filter((_, at) => at !== index))}
            >
              {TEXT.REMOVE_DOCTOR}
            </Button>
          ) : null}
        </div>
      ))}
      {doctors.length < DOCTORS_MAX ? (
        <div>
          <Button
            variant="secondary"
            onClick={() => onChange([...doctors, { ref: '', userId: '' }])}
          >
            {TEXT.ADD_DOCTOR}
          </Button>
        </div>
      ) : null}
    </fieldset>
  );
}
