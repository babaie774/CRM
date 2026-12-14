import { COMMON_TEXT } from '@/shared/constants/common-text';
import type { ContactType, LifecycleStage, SaveContactInput } from '@/api';

export interface ContactFormValues {
  type: ContactType;
  name: string;
  phones: string;
  emails: string;
  city: string;
  source: string;
  lifecycleStage: LifecycleStage;
  tags: string;
  description: string;
}

export const EMPTY_CONTACT_FORM: ContactFormValues = {
  type: 'person',
  name: '',
  phones: '',
  emails: '',
  city: '',
  source: '',
  lifecycleStage: 'lead',
  tags: '',
  description: '',
};

const splitList = (value: string): string[] =>
  value
    .split(/[,،]/)
    .map(item => item.trim())
    .filter(Boolean);

const optional = (value: string): string | undefined =>
  value.trim() || undefined;

export const toContactInput = (
  values: ContactFormValues
): SaveContactInput => ({
  type: values.type,
  name: values.name.trim(),
  phones: splitList(values.phones),
  emails: splitList(values.emails),
  city: optional(values.city),
  source: optional(values.source),
  lifecycleStage: values.lifecycleStage,
  tags: splitList(values.tags),
  description: optional(values.description),
});

export const toContactForm = (contact: {
  type: ContactType;
  name: string;
  phones: string[];
  emails: string[];
  city: string | null;
  source: string | null;
  lifecycleStage: LifecycleStage;
  tags: string[];
  description: string | null;
}): ContactFormValues => ({
  type: contact.type,
  name: contact.name,
  phones: contact.phones.join(COMMON_TEXT.LIST_SEPARATOR),
  emails: contact.emails.join(COMMON_TEXT.LIST_SEPARATOR),
  city: contact.city ?? '',
  source: contact.source ?? '',
  lifecycleStage: contact.lifecycleStage,
  tags: contact.tags.join(COMMON_TEXT.LIST_SEPARATOR),
  description: contact.description ?? '',
});
