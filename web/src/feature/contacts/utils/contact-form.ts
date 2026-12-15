import { COMMON_TEXT } from '@/shared/constants/common-text';
import type {
  ContactMessenger,
  ContactRole,
  ContactType,
  LifecycleStage,
  MessengerApp,
  SaveContactInput,
} from '@/api';

export const CONTACT_ROLES: ContactRole[] = [
  'customer',
  'supplier',
  'partner',
  'employee',
];

export const MESSENGER_APPS: MessengerApp[] = [
  'telegram',
  'bale',
  'eitaa',
  'rubika',
  'whatsapp',
  'instagram',
];

export type MessengerHandles = Record<MessengerApp, string>;

const EMPTY_HANDLES: MessengerHandles = {
  telegram: '',
  bale: '',
  eitaa: '',
  rubika: '',
  whatsapp: '',
  instagram: '',
};

export interface ContactFormValues {
  type: ContactType;
  name: string;
  phones: string;
  emails: string;
  city: string;
  source: string;
  lifecycleStage: LifecycleStage;
  tags: string;
  roles: ContactRole[];
  messengers: MessengerHandles;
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
  roles: [],
  messengers: EMPTY_HANDLES,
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
  roles: values.roles,
  messengers: MESSENGER_APPS.filter(app => values.messengers[app].trim()).map(
    app => ({ app, handle: values.messengers[app].trim() })
  ),
  description: optional(values.description),
});

const toHandles = (messengers: ContactMessenger[]): MessengerHandles => {
  const handles = { ...EMPTY_HANDLES };
  for (const item of messengers) handles[item.app] = item.handle;
  return handles;
};

export const toContactForm = (contact: {
  type: ContactType;
  name: string;
  phones: string[];
  emails: string[];
  city: string | null;
  source: string | null;
  lifecycleStage: LifecycleStage;
  tags: string[];
  roles: ContactRole[];
  messengers: ContactMessenger[];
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
  roles: contact.roles,
  messengers: toHandles(contact.messengers),
  description: contact.description ?? '',
});
