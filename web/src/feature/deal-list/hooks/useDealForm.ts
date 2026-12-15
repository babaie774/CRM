'use client';

import { useState } from 'react';

import {
  useCreateDealMutation,
  usePipelinesQuery,
  useUpdateDealMutation,
  type SaveDealInput,
} from '@/api';
import { useContactOptions } from '@/shared/hooks/useContactOptions';
import { useUserOptions } from '@/shared/hooks/useUserOptions';
import { rialsToTomans, tomansToRials } from '@/shared/utils/format';

import type { DealDetail } from './types';

const digits = (text: string) => text.replace(/[^\d]/g, '');

const toNumber = (text: string): number | null => {
  const clean = digits(text);
  return clean ? Number(clean) : null;
};

/** One form for a new deal and for editing one (05.06, 05.07, 05.12). */
export function useDealForm(
  initial: DealDetail | null,
  onSaved: (id: string) => void
) {
  const pipelines = usePipelinesQuery();
  const owners = useUserOptions();
  const contact = useContactOptions(
    initial
      ? { value: initial.contactId, label: initial.contactName ?? '—' }
      : null
  );
  const create = useCreateDealMutation();
  const update = useUpdateDealMutation();
  const [fields, setFields] = useState({
    title: initial?.title ?? '',
    pipelineId: initial?.pipelineId ?? '',
    stageId: initial?.stageId ?? '',
    value: initial?.value ? String(rialsToTomans(initial.value)) : '',
    probability:
      initial?.probability === null || initial?.probability === undefined
        ? ''
        : String(initial.probability),
    closeDate: initial?.expectedCloseDate?.slice(0, 10) ?? '',
    competitors: initial?.competitors.join('، ') ?? '',
    notes: initial?.notes ?? '',
    ownerUserId: initial?.ownerUserId ?? '',
  });
  const setField = (name: keyof typeof fields, value: string) =>
    setFields(current => ({
      ...current,
      [name]: value,
      ...(name === 'pipelineId' ? { stageId: '' } : {}),
    }));

  const list = pipelines.data ?? [];
  const pipeline =
    list.find(item => item.id === fields.pipelineId) ??
    list.find(item => item.isDefault);
  const probability = toNumber(fields.probability);
  const value = toNumber(fields.value);

  const body = (): SaveDealInput => ({
    title: fields.title.trim(),
    contactId: contact.selected?.value ?? '',
    pipelineId: initial ? undefined : fields.pipelineId || undefined,
    stageId: initial ? undefined : fields.stageId || undefined,
    value: value === null ? null : tomansToRials(value),
    probability: probability === null ? null : Math.min(probability, 100),
    expectedCloseDate: fields.closeDate || null,
    competitors: fields.competitors
      .split(/[,،]/)
      .map(name => name.trim())
      .filter(Boolean),
    notes: fields.notes.trim() || null,
    ownerUserId: fields.ownerUserId || undefined,
  });

  const options = { onSuccess: (deal: { id: string }) => onSaved(deal.id) };
  const submit = () =>
    initial
      ? update.mutate({ ...body(), id: initial.id }, options)
      : create.mutate(body(), options);

  const mutation = initial ? update : create;
  return {
    isNew: !initial,
    fields,
    setField,
    contact,
    owners,
    pipelines: list.map(item => ({ value: item.id, label: item.name })),
    stages: (pipeline?.stages ?? []).map(stage => ({
      value: stage.id,
      label: stage.name,
    })),
    canSubmit: Boolean(fields.title.trim() && contact.selected),
    isSaving: mutation.isPending,
    error: mutation.error?.message,
    submit,
  };
}
