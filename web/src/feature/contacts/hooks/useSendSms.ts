'use client';

import { useState } from 'react';

import {
  useBulkSmsMutation,
  useMessageTemplatesQuery,
  useSendSmsMutation,
} from '@/api';
import { formatNumber } from '@/shared/utils/format';

import { CONTACTS_TEXT, SMS_RESULT_TEXT } from '../constants/contacts-text';

export type SmsTarget = { contactId: string } | { contactIds: string[] };

/** One SMS now (06.16), or a queued SMS to many contacts (15.13). */
export function useSendSms(target: SmsTarget) {
  const templates = useMessageTemplatesQuery('sms');
  const send = useSendSmsMutation();
  const bulk = useBulkSmsMutation();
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
    isSending: send.isPending || bulk.isPending,
    error: send.error?.message ?? bulk.error?.message,
    resultText: send.data
      ? SMS_RESULT_TEXT[send.data.status]
      : bulk.data
        ? CONTACTS_TEXT.BULK_RESULT(
            formatNumber(bulk.data.queuedCount),
            formatNumber(bulk.data.skippedCount)
          )
        : null,
    resultBody: send.data?.body ?? null,
    reset: () => {
      send.reset();
      bulk.reset();
      setTemplateId('');
    },
    send: (text: string, variables: Record<string, string>) => {
      const content = {
        templateId: templateId || undefined,
        text: templateId ? undefined : text.trim(),
        variables: templateId ? variables : undefined,
      };
      if ('contactIds' in target)
        bulk.mutate({ contactIds: target.contactIds, ...content });
      else send.mutate({ contactId: target.contactId, ...content });
    },
  };
}
