import { timingSafeEqual } from 'node:crypto';

import {
  BOOKING_LINK_BATCH_MAX,
  BOOKING_LINK_NAME_MAX_LENGTH,
  BOOKING_LINK_REF_MAX_LENGTH,
} from '../constant';

/** One booking as the site sent it, cleaned up. */
export interface IncomingBooking {
  externalId: string;
  isCancel: boolean;
  name: string | null;
  phone: string | null;
  doctorRef: string | null;
  startsAt: Date | null;
}

const text = (value: unknown, max: number): string | null => {
  if (typeof value === 'number') return String(value).slice(0, max);
  return typeof value === 'string' && value.trim()
    ? value.trim().slice(0, max)
    : null;
};

const moment = (value: unknown): Date | null => {
  if (typeof value !== 'string') return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const readOne = (row: Record<string, unknown>): IncomingBooking | null => {
  const externalId = text(
    row.id ?? row.externalId,
    BOOKING_LINK_REF_MAX_LENGTH
  );
  if (!externalId) return null;
  return {
    externalId,
    isCancel: row.status === 'cancelled' || row.status === 'canceled',
    name: text(row.name ?? row.patientName, BOOKING_LINK_NAME_MAX_LENGTH),
    phone: text(row.phone ?? row.mobile, BOOKING_LINK_REF_MAX_LENGTH),
    doctorRef: text(row.doctorRef ?? row.doctorId, BOOKING_LINK_REF_MAX_LENGTH),
    startsAt: moment(row.startsAt),
  };
};

/**
 * The normalized booking JSON a site or bridge posts (28.15): one booking,
 * or { bookings: [...] }; rows without an id are dropped.
 */
export const parseBookings = (body: unknown): IncomingBooking[] => {
  const root = (body ?? {}) as Record<string, unknown>;
  const rows = Array.isArray(root.bookings) ? root.bookings : [root];
  return rows
    .slice(0, BOOKING_LINK_BATCH_MAX)
    .filter(
      (row): row is Record<string, unknown> =>
        typeof row === 'object' && row !== null
    )
    .map(readOne)
    .filter((row): row is IncomingBooking => row !== null);
};

/** Constant-time compare of the header secret with the saved one. */
export const secretMatches = (
  given: string | undefined,
  expected: string | null
): boolean => {
  if (!given || !expected) return false;
  const left = Buffer.from(given);
  const right = Buffer.from(expected);
  return left.length === right.length && timingSafeEqual(left, right);
};
