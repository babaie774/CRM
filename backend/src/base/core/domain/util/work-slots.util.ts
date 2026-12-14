const MS_IN_MINUTE = 60_000;
const MS_IN_DAY = 86_400_000;
const MINUTES_IN_HOUR = 60;
/** Iran has kept one offset all year since 2022. */
const TEHRAN_OFFSET_MINUTES = 210;
/** A slot must start at least this long from now. */
const SLOT_LEAD_MS = 3_600_000;
const MAX_SLOTS = 300;

/** Working hours of a group of people, in Tehran time. */
export interface WorkHours {
  userIds: string[];
  /** Length of one slot. */
  minutes: number;
  daysAhead: number;
  /** "HH:MM" in Tehran time. */
  dayStart: string;
  dayEnd: string;
  /** JavaScript day numbers: 0 is Sunday, 6 is Saturday. */
  weekdays: number[];
}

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
 * have nothing booked then (25.05, 28.15).
 */
export const freeSlots = (
  hours: WorkHours,
  taken: TakenTime[],
  now: Date
): FreeSlot[] => {
  const slots: FreeSlot[] = [];
  const earliest = now.getTime() + SLOT_LEAD_MS;
  const length = hours.minutes * MS_IN_MINUTE;
  const first = tehranMidnight(now.getTime());
  for (let day = 0; day < hours.daysAhead; day++) {
    const midnight = first + day * MS_IN_DAY;
    if (!hours.weekdays.includes(tehranWeekday(midnight))) continue;
    const end = midnight + minutesOf(hours.dayEnd) * MS_IN_MINUTE;
    let start = midnight + minutesOf(hours.dayStart) * MS_IN_MINUTE;
    for (; start + length <= end; start += length) {
      if (start < earliest) continue;
      const userIds = hours.userIds.filter(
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
      if (slots.length >= MAX_SLOTS) return slots;
    }
  }
  return slots;
};
