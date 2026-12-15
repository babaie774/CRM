import { APPOINTMENT_TIME_ZONE } from '../constant';
import { AppointmentStatus } from '../enum';

const MS_IN_MINUTE = 60_000;

export const computeRemindAt = (
  startsAt: Date,
  reminderMinutes: number | null
): Date | null =>
  reminderMinutes === null
    ? null
    : new Date(startsAt.getTime() - reminderMinutes * MS_IN_MINUTE);

/** Half-open ranges [start, end) overlap when each starts before the other ends. */
export const rangesOverlap = (
  aStart: Date,
  aEnd: Date,
  bStart: Date,
  bEnd: Date
): boolean => aStart < bEnd && bStart < aEnd;

export const durationMinutes = (startsAt: Date, endsAt: Date): number =>
  (endsAt.getTime() - startsAt.getTime()) / MS_IN_MINUTE;

/** Attendance is recorded only once the appointment has started (17.06). */
export const isAttendanceStatus = (status: AppointmentStatus): boolean =>
  status === AppointmentStatus.ATTENDED || status === AppointmentStatus.NO_SHOW;

/** Jalali date and 24h time in the local zone, for the customer SMS. */
export const formatForSms = (at: Date): { date: string; time: string } => ({
  date: new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
    timeZone: APPOINTMENT_TIME_ZONE,
    day: 'numeric',
    month: 'long',
  }).format(at),
  time: new Intl.DateTimeFormat('fa-IR', {
    timeZone: APPOINTMENT_TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(at),
});
