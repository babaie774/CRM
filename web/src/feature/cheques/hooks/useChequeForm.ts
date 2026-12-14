'use client';

import { useState } from 'react';

import { useSaveChequeMutation } from '@/api';
import { useContactOptions } from '@/shared/hooks/useContactOptions';
import {
  rialsToTomans,
  todayInputDate,
  tomansToRials,
} from '@/shared/utils/format';

import type { Cheque, ChequeDirection } from './types';

const optional = (value: string) => value.trim() || undefined;

/** One form for a new cheque and for editing one (18.19). */
export function useChequeForm(
  initial: Cheque | null,
  onSaved: (cheque: Cheque) => void
) {
  const contact = useContactOptions(
    initial?.contactId
      ? { value: initial.contactId, label: initial.contactName ?? '—' }
      : null
  );
  const save = useSaveChequeMutation();
  const [direction, setDirection] = useState<ChequeDirection>(
    initial?.direction ?? 'received'
  );
  const [fields, setFields] = useState({
    sayadNumber: initial?.sayadNumber ?? '',
    serialNumber: initial?.serialNumber ?? '',
    bankName: initial?.bankName ?? '',
    branchName: initial?.branchName ?? '',
    partyName: initial?.partyName ?? '',
    amount: initial ? String(rialsToTomans(initial.amount)) : '',
    issueDate: initial?.issueDate ?? todayInputDate(),
    dueDate: initial?.dueDate ?? '',
    note: initial?.note ?? '',
  });
  const setField = (name: keyof typeof fields, value: string) =>
    setFields(current => ({ ...current, [name]: value }));

  const submit = () =>
    save.mutate(
      {
        id: initial?.id,
        body: {
          direction,
          sayadNumber: fields.sayadNumber.trim(),
          serialNumber: optional(fields.serialNumber),
          bankName: fields.bankName.trim(),
          branchName: optional(fields.branchName),
          partyName: fields.partyName.trim(),
          amount: tomansToRials(Number(fields.amount) || 0),
          issueDate: optional(fields.issueDate),
          dueDate: fields.dueDate,
          contactId: contact.selected?.value,
          invoiceId: initial?.invoiceId ?? undefined,
          note: optional(fields.note),
        },
      },
      { onSuccess: onSaved }
    );

  return {
    isNew: !initial,
    direction,
    setDirection,
    fields,
    setField,
    contact,
    canSubmit: Boolean(
      fields.sayadNumber.trim() &&
        fields.bankName.trim() &&
        fields.partyName.trim() &&
        Number(fields.amount) > 0 &&
        fields.dueDate
    ),
    isSaving: save.isPending,
    error: save.error?.message,
    submit,
  };
}
