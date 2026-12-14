'use client';

import { useState } from 'react';

import { useSaveContactMutation, type Contact } from '@/api';

import {
  EMPTY_CONTACT_FORM,
  toContactForm,
  toContactInput,
  type ContactFormValues,
} from '../utils/contact-form';

export function useContactForm(options: {
  contact?: Contact;
  onSaved: (contact: Contact) => void;
}) {
  const [values, setValues] = useState<ContactFormValues>(
    options.contact ? toContactForm(options.contact) : EMPTY_CONTACT_FORM
  );
  const save = useSaveContactMutation(options.contact?.id);

  const change = <K extends keyof ContactFormValues>(
    key: K,
    value: ContactFormValues[K]
  ) => setValues(current => ({ ...current, [key]: value }));

  const submit = () =>
    save.mutate(toContactInput(values), { onSuccess: options.onSaved });

  return {
    values,
    change,
    submit,
    isSaving: save.isPending,
    error: save.error?.message,
  };
}
