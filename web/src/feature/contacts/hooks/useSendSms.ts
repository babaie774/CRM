'use client';

import { useState } from 'react';

import { useMessageTemplatesQuery, useSendSmsMutation } from '@/api';

/** One SMS to this contact, from a template or free text (06.16). */
export function useSendSms(contactId: string) {
  const templates = useMessageTemplatesQuery('sms');
  const send = useSendSmsMutation();
  const [templateId, setTemplateId] = useState('');
  const activeTemplates = (templates.data ?? []).filter(item => item.isActive);
  const template = activeTemplates.find(item => item.id === templateId);
  const extraPlaceholders = (template?.placeholders ?? []).filter(
    name => name !== 'name'
  );

  return {
    templateOptions: activeTemplates.map(item => ({
      value: item.id,
      label: item.name,
    })),
    templateId,
    setTemplateId,
    templateBody: template?.body ?? null,
    extraPlaceholders,
    isSending: send.isPending,
    error: send.error?.message,
    result: send.data,
    reset: () => {
      send.reset();
      setTemplateId('');
    },
    send: (text: string, variables: Record<string, string>) =>
      send.mutate({
        contactId,
        templateId: templateId || undefined,
        text: templateId ? undefined : text.trim(),
        variables: templateId ? variables : undefined,
      }),
  };
}
