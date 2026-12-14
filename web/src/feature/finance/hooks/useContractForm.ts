'use client';

import { useState } from 'react';

import { useSaveContractMutation } from '@/api';
import { useContactOptions } from '@/shared/hooks/useContactOptions';
import { todayInputDate } from '@/shared/utils/format';

import {
  emptyLine,
  linesOf,
  previewPeriodRials,
  toLinesInput,
  type LineRow,
} from '../utils/contract-form';
import type { Contract, ContractPeriod } from './types';

const optionOf = (id: string | null, name: string | null) =>
  id ? { value: id, label: name ?? '—' } : null;

/** One form for a new contract and for editing one (18.13). */
export function useContractForm(
  initial: Contract | null,
  onSaved: (contract: Contract) => void
) {
  const payer = useContactOptions(
    optionOf(initial?.contactId ?? null, initial?.contactName ?? null)
  );
  const service = useContactOptions(
    optionOf(
      initial?.serviceContactId ?? null,
      initial?.serviceContactName ?? null
    )
  );
  const save = useSaveContractMutation();
  const [title, setTitle] = useState(initial?.title ?? '');
  const [period, setPeriod] = useState<ContractPeriod>(
    initial?.period ?? 'monthly'
  );
  const [startDate, setStartDate] = useState(
    initial?.startDate ?? todayInputDate()
  );
  const [endDate, setEndDate] = useState(initial?.endDate ?? '');
  const [isAutoIssue, setIsAutoIssue] = useState(initial?.isAutoIssue ?? true);
  const [isSendPayLink, setIsSendPayLink] = useState(
    initial?.isSendPayLink ?? false
  );
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [lines, setLines] = useState<LineRow[]>(() => linesOf(initial));

  const updateLine = (
    key: number,
    field: keyof Omit<LineRow, 'key'>,
    value: string
  ) =>
    setLines(rows =>
      rows.map(row => (row.key === key ? { ...row, [field]: value } : row))
    );

  const submit = () => {
    if (!payer.selected) return;
    save.mutate(
      {
        id: initial?.id,
        body: {
          title: title.trim(),
          contactId: payer.selected.value,
          serviceContactId: service.selected?.value ?? null,
          period,
          startDate,
          endDate: endDate || null,
          lines: toLinesInput(lines),
          isAutoIssue,
          isSendPayLink,
          notes: notes.trim() || undefined,
        },
      },
      { onSuccess: onSaved }
    );
  };

  return {
    payer,
    service,
    title,
    setTitle,
    period,
    setPeriod,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    isAutoIssue,
    setIsAutoIssue,
    isSendPayLink,
    setIsSendPayLink,
    notes,
    setNotes,
    lines,
    updateLine,
    addLine: () =>
      setLines(rows => [
        ...rows,
        emptyLine(Math.max(0, ...rows.map(row => row.key)) + 1),
      ]),
    removeLine: (key: number) =>
      setLines(rows =>
        rows.length > 1 ? rows.filter(row => row.key !== key) : rows
      ),
    previewAmount: previewPeriodRials(lines),
    canSubmit: Boolean(payer.selected && title.trim()),
    isSaving: save.isPending,
    error: save.error?.message,
    submit,
  };
}
