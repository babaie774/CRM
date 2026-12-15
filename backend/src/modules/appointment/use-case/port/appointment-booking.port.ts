/** One booked slot, as other modules see it. Times are ISO strings. */
export interface BookingSlot {
  id: string;
  title: string;
  startsAt: string;
  endsAt: string;
  status: string;
  providerUserId: string;
  contactId: string | null;
}

export interface BusyTime {
  providerUserId: string;
  startsAt: Date;
  endsAt: Date;
}

export interface BookSlotInput {
  title: string;
  startsAt: Date;
  endsAt: Date;
  providerUserId: string;
  contactId: string;
  note?: string | null;
  reminderMinutes?: number | null;
}

export type BookingStatusChange =
  'confirmed' | 'attended' | 'no_show' | 'cancelled';

/**
 * Add-ons (the clinic's deposits, cancel rules and waiting list, 25.11 to
 * 25.13) book through the same calendar, overlap check and SMS reminder.
 */
export interface AppointmentBookingPort {
  book(input: BookSlotInput): Promise<BookingSlot>;
  reschedule(id: string, startsAt: Date, endsAt: Date): Promise<BookingSlot>;
  setStatus(id: string, status: BookingStatusChange): Promise<BookingSlot>;
  find(id: string): Promise<BookingSlot>;
  /** Taken time of these providers in [from, to), to offer free slots (25.05). */
  busy(providerUserIds: string[], from: Date, to: Date): Promise<BusyTime[]>;
}

export const APPOINTMENT_BOOKING_PORT = Symbol('APPOINTMENT_BOOKING_PORT');
