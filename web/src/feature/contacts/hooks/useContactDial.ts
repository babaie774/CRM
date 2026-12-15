'use client';

import { useDialMutation } from '@/api';

import { CONTACTS_TEXT } from '../constants/contacts-text';

/** Click to call from the contact's file: the user's extension rings first. */
export function useContactDial(contactId: string) {
  const dial = useDialMutation();
  return {
    isBusy: dial.isPending,
    message:
      dial.error?.message ?? (dial.isSuccess ? CONTACTS_TEXT.DIAL_SENT : null),
    isError: dial.isError,
    run: () => dial.mutate({ contactId }),
  };
}
