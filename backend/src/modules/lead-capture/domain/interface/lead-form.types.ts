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
