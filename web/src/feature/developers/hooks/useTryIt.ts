'use client';

import { useState } from 'react';

import { useTryApiMutation } from '@/api';

import { DEVELOPERS_TEXT } from '../constants/developers-text';
import type { Endpoint } from '../utils/openapi';
import { buildTryPath } from '../utils/openapi';

const JSON_INDENT = 2;

const parseBody = (text: string): { body?: unknown; error?: string } => {
  if (!text.trim()) return {};
  try {
    return { body: JSON.parse(text) as unknown };
  } catch {
    return { error: DEVELOPERS_TEXT.TRY_BAD_JSON };
  }
};

/** One endpoint's "try it" form: parameters, body and the answer (16.15). */
export function useTryIt(endpoint: Endpoint, apiKey: string) {
  const call = useTryApiMutation();
  const [values, setValues] = useState<Record<string, string>>({});
  const [bodyText, setBodyText] = useState(
    endpoint.bodyExample === undefined
      ? ''
      : JSON.stringify(endpoint.bodyExample, null, JSON_INDENT)
  );
  const [bodyError, setBodyError] = useState<string | null>(null);

  const send = () => {
    const parsed = parseBody(bodyText);
    setBodyError(parsed.error ?? null);
    if (parsed.error) return;
    call.mutate({
      method: endpoint.method,
      path: buildTryPath(endpoint.path, values, endpoint.parameters),
      apiKey: apiKey.trim(),
      body: parsed.body,
    });
  };

  return {
    values,
    setValue: (name: string, value: string) =>
      setValues(current => ({ ...current, [name]: value })),
    hasBody: endpoint.bodyExample !== undefined,
    bodyText,
    setBodyText,
    bodyError: bodyError ?? call.error?.message ?? null,
    canSend: apiKey.trim().length > 0,
    isSending: call.isPending,
    send,
    result: call.data
      ? {
          ...call.data,
          text: JSON.stringify(call.data.body, null, JSON_INDENT),
        }
      : null,
  };
}
