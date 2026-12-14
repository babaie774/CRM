import type { LeadForm, SaveLeadFormInput } from '../hooks/types';

export interface LeadFormValues extends Required<
  Omit<SaveLeadFormInput, 'description' | 'campaignId' | 'successMessage'>
> {
  id?: string;
  description: string;
  campaignId: string;
  successMessage: string;
}

export const EMPTY_LEAD_FORM: LeadFormValues = {
  name: '',
  title: '',
  description: '',
  fields: { email: 'hidden', city: 'optional', need: 'optional' },
  campaignId: '',
  source: '',
  successMessage: '',
  isActive: true,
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
});

/** iframe snippet for the tenant's website. */
export const embedCode = (url: string, title: string): string =>
  `<iframe src="${url}" title="${title.replace(/"/g, '&quot;')}" style="width:100%;min-height:560px;border:0" loading="lazy"></iframe>`;
