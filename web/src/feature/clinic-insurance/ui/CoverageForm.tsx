'use client';

import { useState, type FormEvent } from 'react';

import {
  CheckboxField,
  SelectField,
  TextField,
} from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';

import { CLINIC_INSURANCE_TEXT as TEXT } from '../constants/clinic-insurance-text';
import type { InsurerKind } from '../hooks/types';
import type { CoverageState } from '../hooks/useCoverage';

import { Hint, INSURER_OPTIONS } from './insurance-ui';

const TEXT_MAX = 300;
const PERCENT_MAX = 100;

interface CoverageFormProps {
  contactId: string;
  visitId?: string;
  coverage: CoverageState;
}

/** One coverage check: through the bridge, or the result typed by hand. */
export function CoverageForm({
  contactId,
  visitId,
  coverage,
}: CoverageFormProps) {
  const [insurer, setInsurer] = useState<InsurerKind>('tamin');
  const [nationalCode, setNationalCode] = useState('');
  const [isCovered, setIsCovered] = useState(true);
  const [planName, setPlanName] = useState('');
  const [percent, setPercent] = useState('');
  const [validUntil, setValidUntil] = useState('');
  const [note, setNote] = useState('');
  const { isManual, create } = coverage;

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    create.run(
      {
        contactId,
        visitId,
        insurer,
        nationalCode: nationalCode.trim() || undefined,
        manual: isManual
          ? {
              isCovered,
              planName: planName.trim() || undefined,
              coverPercent: percent ? Number(percent) : undefined,
              validUntil: validUntil || undefined,
              note: note.trim() || undefined,
            }
          : undefined,
      },
      () => setNote('')
    );
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      <Hint>{isManual ? TEXT.MANUAL_HINT : TEXT.BRIDGE_HINT}</Hint>
      <SelectField
        label={TEXT.INSURER}
        options={INSURER_OPTIONS}
        value={insurer}
        onChange={event => setInsurer(event.target.value as InsurerKind)}
      />
      <TextField
        label={TEXT.NATIONAL_CODE}
        hint={TEXT.NATIONAL_CODE_HINT}
        inputMode="numeric"
        dir="ltr"
        pattern="\d{10}"
        maxLength={10}
        value={nationalCode}
        onChange={event => setNationalCode(event.target.value)}
      />
      {isManual ? (
        <>
          <CheckboxField
            label={TEXT.IS_COVERED}
            checked={isCovered}
            onChange={setIsCovered}
          />
          <TextField
            label={TEXT.PLAN}
            maxLength={TEXT_MAX}
            value={planName}
            onChange={event => setPlanName(event.target.value)}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <TextField
              label={TEXT.COVER_PERCENT}
              type="number"
              min={0}
              max={PERCENT_MAX}
              value={percent}
              onChange={event => setPercent(event.target.value)}
            />
            <TextField
              label={TEXT.VALID_UNTIL}
              type="date"
              value={validUntil}
              onChange={event => setValidUntil(event.target.value)}
            />
          </div>
          <TextField
            label={TEXT.NOTE}
            maxLength={TEXT_MAX}
            value={note}
            onChange={event => setNote(event.target.value)}
          />
        </>
      ) : null}
      <FormFooter
        label={isManual ? TEXT.SAVE_RESULT : TEXT.CHECK}
        isSaving={create.isBusy}
        error={create.error}
      />
    </form>
  );
}
