import {
  BOOKING_LEAD_MS,
  BOOKING_MAX_SLOTS,
  MINUTES_IN_HOUR,
  MS_IN_DAY,
  MS_IN_MINUTE,
  TEHRAN_OFFSET_MINUTES,
} from '../constant';
import { LeadFormBooking } from '../interface/lead-form.types';

const OFFSET_MS = TEHRAN_OFFSET_MINUTES * MS_IN_MINUTE;

export interface TakenTime {
  userId: string;
  startsAt: Date;
  endsAt: Date;
}

export interface FreeSlot {
  startsAt: Date;
  endsAt: Date;
  /** Who is free then, in the order the form lists them. */
  userIds: string[];
}

const minutesOf = (time: string): number => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * MINUTES_IN_HOUR + minutes;
};

/** Midnight of the Tehran day that holds this moment, as a UTC instant. */
const tehranMidnight = (moment: number): number =>
  Math.floor((moment + OFFSET_MS) / MS_IN_DAY) * MS_IN_DAY - OFFSET_MS;

const tehranWeekday = (midnight: number): number =>
  new Date(midnight + OFFSET_MS).getUTCDay();

/**
 * Open slots in the working hours of the next days, each with the users who
 * have nothing booked then (25.05).
 */
export const freeSlots = (
  booking: LeadFormBooking,
  taken: TakenTime[],
  now: Date
): FreeSlot[] => {
  const slots: FreeSlot[] = [];
  const earliest = now.getTime() + BOOKING_LEAD_MS;
  const length = booking.minutes * MS_IN_MINUTE;
  const first = tehranMidnight(now.getTime());
  for (let day = 0; day < booking.daysAhead; day++) {
    const midnight = first + day * MS_IN_DAY;
    if (!booking.weekdays.includes(tehranWeekday(midnight))) continue;
    const end = midnight + minutesOf(booking.dayEnd) * MS_IN_MINUTE;
    let start = midnight + minutesOf(booking.dayStart) * MS_IN_MINUTE;
    for (; start + length <= end; start += length) {
      if (start < earliest) continue;
      const userIds = booking.userIds.filter(
        userId =>
          !taken.some(
            item =>
              item.userId === userId &&
              item.startsAt.getTime() < start + length &&
              item.endsAt.getTime() > start
          )
      );
      if (!userIds.length) continue;
      slots.push({
        startsAt: new Date(start),
        endsAt: new Date(start + length),
        userIds,
      });
      if (slots.length >= BOOKING_MAX_SLOTS) return slots;
    }
  }
  return slots;
};
