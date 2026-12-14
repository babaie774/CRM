import { AppointmentStatus } from '../enum';

export const APPOINTMENT_TITLE_MAX_LENGTH = 200;
export const APPOINTMENT_TEXT_MAX_LENGTH = 4000;
export const APPOINTMENT_LOCATION_MAX_LENGTH = 200;
export const APPOINTMENT_AUDIT_ENTITY = 'appointment';
export const APPOINTMENT_RELATED_TYPE = 'appointment';
export const APPOINTMENT_RANGE_MAX_ROWS = 500;
export const APPOINTMENT_MAX_MINUTES = 24 * 60;
/** Reminder lead time limits: up to a week before (17.09). */
export const APPOINTMENT_REMINDER_MAX_MINUTES = 7 * 24 * 60;
export const APPOINTMENT_JOB_BATCH_SIZE = 200;
/** Local time zone of the SMS text until tenants pick their own (23.10). */
export const APPOINTMENT_TIME_ZONE = 'Asia/Tehran';

/** Statuses that still hold the time slot. */
export const APPOINTMENT_ACTIVE_STATUSES: AppointmentStatus[] = [
  AppointmentStatus.BOOKED,
  AppointmentStatus.CONFIRMED,
];
