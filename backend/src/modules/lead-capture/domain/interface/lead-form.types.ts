import type { WorkHours } from '@modules/base/core/domain/util';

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
export interface LeadFormBooking extends WorkHours {
  title: string;
}

/** Answers kept between the steps of a multi-step form (25.04). */
export interface LeadFormDraftData {
  name: string;
  phone: string;
  need?: string;
  city?: string;
}
