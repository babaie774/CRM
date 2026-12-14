import type {
  LeadForm,
  LeadFormBooking,
  SaveLeadFormInput,
} from '../hooks/types';

export interface LeadFormValues extends Required<
  Omit<
    SaveLeadFormInput,
    'description' | 'campaignId' | 'successMessage' | 'booking'
  >
> {
  id?: string;
  description: string;
  campaignId: string;
  successMessage: string;
  hasBooking: boolean;
  booking: LeadFormBooking;
}

const SATURDAY_TO_WEDNESDAY = [6, 0, 1, 2, 3];

export const EMPTY_BOOKING: LeadFormBooking = {
  userIds: [],
  title: '',
  minutes: 30,
  daysAhead: 7,
  dayStart: '09:00',
  dayEnd: '17:00',
  weekdays: SATURDAY_TO_WEDNESDAY,
};

export const EMPTY_LEAD_FORM: LeadFormValues = {
  name: '',
  title: '',
  description: '',
  fields: { email: 'hidden', city: 'optional', need: 'optional' },
  campaignId: '',
  source: '',
  successMessage: '',
  isActive: true,
  isMultiStep: false,
  hasBooking: false,
  booking: EMPTY_BOOKING,
};

export const toFormValues = (form: LeadForm): LeadFormValues => ({
  id: form.id,
  name: form.name,
  title: form.title,
  description: form.description ?? '',
  fields: form.fields,
  campaignId: form.campaignId ?? '',
  source: form.source,
  successMessage: form.successMessage ?? '',
  isActive: form.isActive,
  isMultiStep: form.isMultiStep,
  hasBooking: Boolean(form.booking),
  booking: form.booking ?? EMPTY_BOOKING,
});

export const fromFormValues = (
  values: LeadFormValues
): SaveLeadFormInput & { id?: string } => ({
  id: values.id,
  name: values.name.trim(),
  title: values.title.trim(),
  description: values.description.trim() || null,
  fields: values.fields,
  campaignId: values.campaignId || null,
  source: values.source.trim() || undefined,
  successMessage: values.successMessage.trim() || null,
  isActive: values.isActive,
  isMultiStep: values.isMultiStep,
  booking: values.hasBooking
    ? { ...values.booking, title: values.booking.title.trim() }
    : null,
});

/** iframe snippet for the tenant's website. */
export const embedCode = (url: string, title: string): string =>
  `<iframe src="${url}" title="${title.replace(/"/g, '&quot;')}" style="width:100%;min-height:560px;border:0" loading="lazy"></iframe>`;
