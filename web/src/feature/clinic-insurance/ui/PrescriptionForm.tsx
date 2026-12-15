'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { SelectField, TextField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';

import { CLINIC_INSURANCE_TEXT as TEXT } from '../constants/clinic-insurance-text';
import type { InsurerKind, Prescription } from '../hooks/types';
import type { VisitPrescriptionsState } from '../hooks/usePrescriptions';

import { INSURER_OPTIONS } from './insurance-ui';
import {
  emptyItem,
  type ItemDraft,
  PrescriptionItemsField,
} from './PrescriptionItemsField';

const TEXT_MAX = 300;
const CODE_MAX = 40;

const draftsOf = (prescription: Prescription | null): ItemDraft[] =>
  prescription
    ? prescription.items.map((item, index) => ({
        key: index + 1,
        name: item.name,
        code: item.code ?? '',
        dose: item.dose ?? '',
        quantity: String(item.quantity),
        instructions: item.instructions ?? '',
      }))
    : [emptyItem(1)];

interface PrescriptionFormProps {
  visitId: string;
  contactId: string;
  prescription: Prescription | null;
  lastDoctorCode: string;
  save: VisitPrescriptionsState['save'];
  onDone: () => void;
}

/** A new or changed prescription, saved as a draft. */
export function PrescriptionForm(props: PrescriptionFormProps) {
  const { prescription, save } = props;
  const [insurer, setInsurer] = useState<InsurerKind>(
    prescription?.insurer ?? 'tamin'
  );
  const [nationalCode, setNationalCode] = useState(
    prescription?.nationalCode ?? ''
  );
  const [doctorCode, setDoctorCode] = useState(
    prescription?.doctorCode ?? props.lastDoctorCode
  );
  const [items, setItems] = useState(() => draftsOf(prescription));
  const [note, setNote] = useState(prescription?.note ?? '');

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const body = {
      contactId: props.contactId,
      visitId: props.visitId,
      insurer,
      nationalCode: nationalCode.trim() || undefined,
      doctorCode: doctorCode.trim(),
      items: items.map(item => ({
        name: item.name.trim(),
        code: item.code.trim() || undefined,
        dose: item.dose.trim() || undefined,
        quantity: Number(item.quantity),
        instructions: item.instructions.trim() || undefined,
      })),
      note: note.trim() || undefined,
    };
    save.run({ id: prescription?.id, body }, props.onDone);
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <SelectField
          label={TEXT.INSURER}
          options={INSURER_OPTIONS}
          value={insurer}
          onChange={event => setInsurer(event.target.value as InsurerKind)}
        />
        <TextField
          label={TEXT.NATIONAL_CODE}
          inputMode="numeric"
          dir="ltr"
          pattern="\d{10}"
          maxLength={10}
          value={nationalCode}
          onChange={event => setNationalCode(event.target.value)}
        />
        <TextField
          label={TEXT.DOCTOR_CODE}
          dir="ltr"
          required
          maxLength={CODE_MAX}
          value={doctorCode}
          onChange={event => setDoctorCode(event.target.value)}
        />
      </div>
      <PrescriptionItemsField items={items} onChange={setItems} />
      <TextField
        label={TEXT.NOTE}
        maxLength={TEXT_MAX}
        value={note}
        onChange={event => setNote(event.target.value)}
      />
      <FormFooter label={TEXT.SAVE} isSaving={save.isBusy} error={save.error} />
      <div className="flex justify-end">
        <Button variant="secondary" onClick={props.onDone}>
          {TEXT.CANCEL}
        </Button>
      </div>
    </form>
  );
}
