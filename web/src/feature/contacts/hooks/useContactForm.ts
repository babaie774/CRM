'use client';

import { useState } from 'react';

import {
  ApiError,
  CONTACT_DUPLICATE_STATUS,
  useContactDuplicatesQuery,
  useSaveContactMutation,
  type Contact,
} from '@/api';
import { useContactOptions } from '@/shared/hooks/useContactOptions';
import { useSession } from '@/shared/hooks/auth/useSession';
import { useUserOptions } from '@/shared/hooks/useUserOptions';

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
  const { contact } = options;
  const [values, setValues] = useState<ContactFormValues>(
    contact ? toContactForm(contact) : EMPTY_CONTACT_FORM
  );
  const save = useSaveContactMutation(contact?.id);
  const organizations = useContactOptions(
    contact?.organizationId
      ? {
          value: contact.organizationId,
          label: contact.organizationName ?? '',
        }
      : null,
    'organization'
  );
  const owners = useUserOptions();
  const session = useSession();
  const input = toContactInput(values);
  const isDuplicate =
    save.error instanceof ApiError &&
    save.error.status === CONTACT_DUPLICATE_STATUS;
  const duplicates = useContactDuplicatesQuery(
    {
      phone: input.phones[0],
      email: input.emails[0],
      excludeId: contact?.id,
    },
    isDuplicate
  );

  const change = <K extends keyof ContactFormValues>(
    key: K,
    value: ContactFormValues[K]
  ) => setValues(current => ({ ...current, [key]: value }));

  const send = (isDuplicateAllowed: boolean) =>
    save.mutate(toContactInput(values, isDuplicateAllowed), {
      onSuccess: options.onSaved,
    });

  return {
    values,
    change,
    submit: () => send(false),
    saveAnyway: () => send(true),
    isSaving: save.isPending,
    error: isDuplicate ? undefined : save.error?.message,
    isDuplicate,
    duplicates: duplicates.data ?? [],
    organizations: {
      ...organizations,
      select: (option: { value: string; label: string } | null) => {
        organizations.setSelected(option);
        change('organizationId', option?.value ?? '');
      },
    },
    owners,
    canChangeOwner: session.isManager,
  };
}
