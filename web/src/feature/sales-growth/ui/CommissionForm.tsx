'use client';

import { useState, type FormEvent } from 'react';

import { SelectField, TextField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';

import {
  COMMISSION_ROLE_LABELS,
  COMMISSION_TEXT as TEXT,
  COMMON_TEXT,
} from '../constants/sales-growth-text';
import { useCommissionFormOptions } from '../hooks/useCommissions';
import type { AddCommissionInput } from '../hooks/types';

type ExtraRole = AddCommissionInput['role'];

interface CommissionFormProps {
  isSaving: boolean;
  error?: string;
  onSubmit: (input: AddCommissionInput) => void;
}

const ROLES = (['assist', 'referrer'] as ExtraRole[]).map(role => ({
  value: role,
  label: COMMISSION_ROLE_LABELS[role],
}));

/** Adds a helper's or a referrer's share to a won deal. */
export function CommissionForm(props: CommissionFormProps) {
  const options = useCommissionFormOptions();
  const [dealId, setDealId] = useState('');
  const [role, setRole] = useState<ExtraRole>('assist');
  const [userId, setUserId] = useState('');
  const [referrerName, setReferrerName] = useState('');
  const [percent, setPercent] = useState('');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const value = percent.trim() ? Number(percent) : undefined;
    props.onSubmit({
      dealId,
      role,
      userId: role === 'assist' ? userId || null : null,
      referrerName: role === 'referrer' ? referrerName.trim() || null : null,
      ...(value === undefined || Number.isNaN(value) ? {} : { percent: value }),
    });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <SelectField
        label={TEXT.DEAL}
        placeholder={COMMON_TEXT.CHOOSE}
        required
        options={options.deals}
        value={dealId}
        onChange={event => setDealId(event.target.value)}
      />
      <SelectField
        label={TEXT.ROLE}
        options={ROLES}
        value={role}
        onChange={event => setRole(event.target.value as ExtraRole)}
      />
      {role === 'assist' ? (
        <SelectField
          label={TEXT.USER}
          placeholder={COMMON_TEXT.CHOOSE}
          required
          options={options.users}
          value={userId}
          onChange={event => setUserId(event.target.value)}
        />
      ) : (
        <TextField
          label={TEXT.REFERRER_NAME}
          required
          value={referrerName}
          onChange={event => setReferrerName(event.target.value)}
        />
      )}
      <TextField
        label={TEXT.PERCENT}
        inputMode="decimal"
        dir="ltr"
        value={percent}
        onChange={event => setPercent(event.target.value)}
      />
      <FormFooter
        label={TEXT.SAVE}
        isSaving={props.isSaving}
        error={props.error}
      />
    </form>
  );
}
