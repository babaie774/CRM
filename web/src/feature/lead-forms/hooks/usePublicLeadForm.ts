'use client';

import { useSearchParams } from 'next/navigation';
import { useState } from 'react';

import {
  useBookLeadFormSlotMutation,
  useLeadFormSlotsQuery,
  useLeadFormStepMutation,
  usePublicLeadFormQuery,
  useStartLeadFormMutation,
  useSubmitLeadFormMutation,
} from '@/api';

const UTM_KEYS = ['source', 'medium', 'campaign', 'term', 'content'] as const;

export interface PublicFormValues {
  name: string;
  phone: string;
  email: string;
  city: string;
  need: string;
  website: string;
}

/** Where a visitor is in a form that runs in steps (25.04, 25.05). */
export type FormStage = 'contact' | 'details' | 'booking' | 'done';

const readUtm = (params: URLSearchParams) => {
  const utm: Record<string, string> = {};
  for (const key of UTM_KEYS) {
    const value = params.get(`utm_${key}`);
    if (value) utm[key] = value;
  }
  return Object.keys(utm).length > 0 ? utm : undefined;
};

/** The visitor side of a web form: no session, the token is the only key. */
export function usePublicLeadForm(token: string) {
  const params = useSearchParams();
  const [renderedAt] = useState(() => Date.now());
  const [stage, setStage] = useState<FormStage>('contact');
  const [draftToken, setDraftToken] = useState('');
  const [doneMessage, setDoneMessage] = useState('');
  const form = usePublicLeadFormQuery(token);
  const submit = useSubmitLeadFormMutation(token);
  const start = useStartLeadFormMutation(token);
  const step = useLeadFormStepMutation(token);
  const book = useBookLeadFormSlotMutation(token);
  const slots = useLeadFormSlotsQuery(token, stage === 'booking');

  const data = form.data;
  const hasBooking = Boolean(data?.bookingMinutes);
  const isStepped = Boolean(data?.isMultiStep || hasBooking);
  const hasDetails = Boolean(
    data && (data.fields.city !== 'hidden' || data.fields.need !== 'hidden')
  );

  const finish = (message: string) => {
    setDoneMessage(message);
    setStage('done');
  };
  const afterDetails = (draft: string, message: string) => {
    if (hasBooking) setStage('booking');
    else if (message) finish(message);
    else
      step.mutate(
        { draftToken: draft },
        { onSuccess: result => finish(result.message) }
      );
  };

  const busy = submit.isPending || start.isPending || step.isPending;
  const error =
    submit.error?.message ?? start.error?.message ?? step.error?.message;

  return {
    form: data,
    isLoading: form.isPending,
    hasError: form.isError,
    stage: submit.isSuccess ? ('done' as const) : stage,
    isStepped,
    hasDetails,
    isSending: busy,
    sendError: error,
    doneMessage: submit.data?.message ?? doneMessage,
    /** The first (or only) page: name, phone and, on a one-page form, the rest. */
    send: (values: PublicFormValues) => {
      const contact = {
        name: values.name.trim(),
        phone: values.phone.trim(),
        email: values.email.trim() || undefined,
        website: values.website || undefined,
        utm: readUtm(params),
        renderedAt,
      };
      if (!isStepped) {
        submit.mutate({
          ...contact,
          city: values.city.trim() || undefined,
          need: values.need.trim() || undefined,
        });
        return;
      }
      start.mutate(contact, {
        onSuccess: result => {
          setDraftToken(result.draftToken);
          if (hasDetails) setStage('details');
          else afterDetails(result.draftToken, '');
        },
      });
    },
    sendDetails: (values: PublicFormValues) =>
      step.mutate(
        {
          draftToken,
          city: values.city.trim() || undefined,
          need: values.need.trim() || undefined,
        },
        {
          onSuccess: result =>
            afterDetails(draftToken, hasBooking ? '' : result.message),
        }
      ),
    slots: slots.data ?? [],
    isLoadingSlots: slots.isPending,
    slotsError: slots.error?.message,
    isBooking: book.isPending,
    bookError: book.error?.message,
    book: (startsAt: string) =>
      book.mutate(
        { draftToken, startsAt },
        {
          onSuccess: result => finish(result.message),
          onError: () => void slots.refetch(),
        }
      ),
  };
}
