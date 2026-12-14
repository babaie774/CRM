import { FormFieldMode } from '../enum';

/** Optional fields a form shows; name and phone are always asked. */
export interface LeadFormFields {
  email: FormFieldMode;
  city: FormFieldMode;
  need: FormFieldMode;
}

export interface LeadFormStats {
  formId: string;
  accepted: number;
  rejected: number;
}

/** Who visitors may book a sales meeting with, and when (25.05). */
export interface LeadFormBooking {
  userIds: string[];
  title: string;
  minutes: number;
  daysAhead: number;
  /** "HH:MM" in Tehran time. */
  dayStart: string;
  dayEnd: string;
  /** JavaScript day numbers: 0 is Sunday, 6 is Saturday. */
  weekdays: number[];
}

/** Answers kept between the steps of a multi-step form (25.04). */
export interface LeadFormDraftData {
  name: string;
  phone: string;
  need?: string;
  city?: string;
}
