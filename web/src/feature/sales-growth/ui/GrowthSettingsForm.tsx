'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { TextField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { Panel } from '@/shared/components/base/Panel';
import { rialsToTomans, tomansToRials } from '@/shared/utils/format';

import { SETTINGS_TEXT as TEXT } from '../constants/sales-growth-text';
import type { GrowthSettings, LoyaltyTier } from '../hooks/types';

interface GrowthSettingsFormProps {
  initial: GrowthSettings;
  isSaving: boolean;
  isSaved: boolean;
  error?: string;
  onSubmit: (input: GrowthSettings) => void;
}

const show = (value: number | null) => (value === null ? '' : String(value));
const showTomans = (rials: number | null) =>
  rials === null ? '' : String(rialsToTomans(rials));
const intOrNull = (value: string) => {
  const clean = value.replace(/\D/g, '');
  return clean ? Number(clean) : null;
};
const rialsOrNull = (tomans: string) => {
  const value = intOrNull(tomans);
  return value === null ? null : tomansToRials(value);
};
const percent = (value: string) => Number(value) || 0;

export function GrowthSettingsForm(props: GrowthSettingsFormProps) {
  const initial = props.initial;
  const [approvalPercent, setApprovalPercent] = useState(
    show(initial.approvalPercent)
  );
  const [approvalAmount, setApprovalAmount] = useState(
    showTomans(initial.approvalAmount)
  );
  const [ownerPercent, setOwnerPercent] = useState(
    String(initial.ownerPercent)
  );
  const [assistPercent, setAssistPercent] = useState(
    String(initial.assistPercent)
  );
  const [referrerPercent, setReferrerPercent] = useState(
    String(initial.referrerPercent)
  );
  const [tomansPerPoint, setTomansPerPoint] = useState(
    showTomans(initial.rialsPerPoint)
  );
  const [tiers, setTiers] = useState<LoyaltyTier[]>(initial.loyaltyTiers);

  const updateTier = (index: number, patch: Partial<LoyaltyTier>) =>
    setTiers(rows =>
      rows.map((row, at) => (at === index ? { ...row, ...patch } : row))
    );
  const submit = (event: FormEvent) => {
    event.preventDefault();
    props.onSubmit({
      approvalPercent: intOrNull(approvalPercent),
      approvalAmount: rialsOrNull(approvalAmount),
      ownerPercent: percent(ownerPercent),
      assistPercent: percent(assistPercent),
      referrerPercent: percent(referrerPercent),
      rialsPerPoint: rialsOrNull(tomansPerPoint),
      loyaltyTiers: tiers.map(tier => ({ ...tier, name: tier.name.trim() })),
    });
  };
  const numberField = (
    label: string,
    value: string,
    onChange: (value: string) => void,
    hint?: string
  ) => (
    <TextField
      label={label}
      hint={hint}
      inputMode="decimal"
      dir="ltr"
      value={value}
      onChange={event => onChange(event.target.value)}
    />
  );

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <Panel title={TEXT.DISCOUNTS}>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {numberField(
            TEXT.APPROVAL_PERCENT,
            approvalPercent,
            setApprovalPercent,
            TEXT.EMPTY_HINT
          )}
          {numberField(
            TEXT.APPROVAL_AMOUNT,
            approvalAmount,
            setApprovalAmount,
            TEXT.EMPTY_HINT
          )}
        </div>
      </Panel>
      <Panel title={TEXT.COMMISSIONS}>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {numberField(TEXT.OWNER_PERCENT, ownerPercent, setOwnerPercent)}
          {numberField(TEXT.ASSIST_PERCENT, assistPercent, setAssistPercent)}
          {numberField(
            TEXT.REFERRER_PERCENT,
            referrerPercent,
            setReferrerPercent
          )}
        </div>
      </Panel>
      <Panel title={TEXT.LOYALTY}>
        <div className="flex flex-col gap-3">
          {numberField(
            TEXT.RIALS_PER_POINT,
            tomansPerPoint,
            setTomansPerPoint,
            TEXT.LOYALTY_OFF_HINT
          )}
          <fieldset className="flex flex-col gap-3">
            <legend className="mb-2 text-sm font-bold">{TEXT.TIERS}</legend>
            {tiers.map((tier, index) => (
              <div
                key={index}
                className="grid grid-cols-1 items-end gap-3 sm:grid-cols-3"
              >
                <TextField
                  label={`${TEXT.TIER_NAME} ${index + 1}`}
                  required
                  value={tier.name}
                  onChange={event =>
                    updateTier(index, { name: event.target.value })
                  }
                />
                <TextField
                  label={`${TEXT.TIER_POINTS} ${index + 1}`}
                  inputMode="numeric"
                  dir="ltr"
                  required
                  value={String(tier.minPoints)}
                  onChange={event =>
                    updateTier(index, {
                      minPoints: intOrNull(event.target.value) ?? 0,
                    })
                  }
                />
                <Button
                  variant="secondary"
                  onClick={() =>
                    setTiers(rows => rows.filter((_, at) => at !== index))
                  }
                >
                  {TEXT.REMOVE_TIER}
                </Button>
              </div>
            ))}
            <div>
              <Button
                variant="secondary"
                onClick={() =>
                  setTiers(rows => [...rows, { name: '', minPoints: 1 }])
                }
              >
                {TEXT.ADD_TIER}
              </Button>
            </div>
          </fieldset>
        </div>
      </Panel>
      {props.isSaved ? (
        <p role="status" className="text-sm text-good">
          {TEXT.SAVED}
        </p>
      ) : null}
      <FormFooter
        label={TEXT.SAVE}
        isSaving={props.isSaving}
        error={props.error}
      />
    </form>
  );
}
