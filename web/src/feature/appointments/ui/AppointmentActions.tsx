'use client';

import { Button } from '@/shared/components/base/Button';

import { APPOINTMENTS_TEXT } from '../constants/appointments-text';
import type { Appointment } from '../hooks/types';
import type { useAppointmentWeek } from '../hooks/useAppointmentWeek';

interface AppointmentActionsProps {
  item: Appointment;
  week: ReturnType<typeof useAppointmentWeek>;
  onEdit: () => void;
  onDelete: () => void;
}

/** Status changes, edit and delete for one appointment. */
export function AppointmentActions({
  item,
  week,
  onEdit,
  onDelete,
}: AppointmentActionsProps) {
  const isActive = item.status === 'booked' || item.status === 'confirmed';
  const remove = week.canDelete ? (
    <Button variant="ghost" onClick={onDelete}>
      {APPOINTMENTS_TEXT.DELETE}
    </Button>
  ) : null;
  if (!isActive) return remove;
  return (
    <span className="flex flex-wrap gap-2">
      <Button variant="secondary" onClick={onEdit}>
        {APPOINTMENTS_TEXT.EDIT}
      </Button>
      {remove}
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
}
