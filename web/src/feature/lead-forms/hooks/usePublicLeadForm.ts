'use client';

import { useSearchParams } from 'next/navigation';
import { useState } from 'react';

import { usePublicLeadFormQuery, useSubmitLeadFormMutation } from '@/api';

const UTM_KEYS = ['source', 'medium', 'campaign', 'term', 'content'] as const;

export interface PublicFormValues {
  name: string;
  phone: string;
  email: string;
  city: string;
  need: string;
  website: string;
}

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
  const form = usePublicLeadFormQuery(token);
  const submit = useSubmitLeadFormMutation(token);

  return {
    form: form.data,
    isLoading: form.isPending,
    hasError: form.isError,
    isSending: submit.isPending,
    sendError: submit.error?.message,
    isSent: submit.isSuccess,
    sentMessage: submit.data?.message,
    send: (values: PublicFormValues) =>
      submit.mutate({
        name: values.name.trim(),
        phone: values.phone.trim(),
        email: values.email.trim() || undefined,
        city: values.city.trim() || undefined,
        need: values.need.trim() || undefined,
        website: values.website || undefined,
        utm: readUtm(params),
        renderedAt,
      }),
  };
}
