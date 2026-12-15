import Link from 'next/link';
import type { ReactNode } from 'react';

import { Chip } from '@/shared/components/base/Chip';
import { formatTime } from '@/shared/utils/format';

import {
  APPOINTMENTS_TEXT,
  STATUS_LABELS,
  STATUS_TONES,
} from '../constants/appointments-text';
import type { Appointment } from '../hooks/types';

interface AppointmentItemProps {
  item: Appointment;
  actions: ReactNode;
}

export function AppointmentItem({ item, actions }: AppointmentItemProps) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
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
      {actions}
    </li>
  );
}
