'use client';

import { useState, type FormEvent } from 'react';

import { CheckboxField, TextField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { rialsToTomans } from '@/shared/utils/format';

import { CLINIC_TEXT as TEXT } from '../constants/clinic-text';
import type { ClinicSettings } from '../hooks/types';

import { tomanInput, toNumber } from './clinic-ui';

interface ClinicSettingsFormProps {
  settings: ClinicSettings;
  isReadOnly: boolean;
  isSaving: boolean;
  error?: string;
  onSubmit: (settings: ClinicSettings) => void;
}

/** The visit flow (28.05) and the booking rules (25.12). */
export function ClinicSettingsForm(props: ClinicSettingsFormProps) {
  const start = props.settings;
  const [hasWaiting, setHasWaiting] = useState(start.hasWaitingStep);
  const [hasCheckout, setHasCheckout] = useState(start.hasCheckoutStep);
  const [cancelHours, setCancelHours] = useState(String(start.cancelHours));
  const [lateFee, setLateFee] = useState(
    String(rialsToTomans(start.lateCancelFee))
  );
  const [maxMoves, setMaxMoves] = useState(String(start.maxReschedules));
  const [offers, setOffers] = useState(String(start.offerCount));
  const [isConfidential, setIsConfidential] = useState(
    start.isConfidentialDefault
  );
  const [isEconomy, setIsEconomy] = useState(Boolean(start.isEconomy));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    props.onSubmit({
      hasWaitingStep: hasWaiting,
      hasCheckoutStep: hasCheckout,
      cancelHours: toNumber(cancelHours),
      lateCancelFee: tomanInput(lateFee),
      maxReschedules: toNumber(maxMoves),
      offerCount: toNumber(offers, 1),
      isConfidentialDefault: isConfidential,
      isEconomy,
    });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <fieldset disabled={props.isReadOnly} className="flex flex-col gap-3">
        <CheckboxField
          label={TEXT.HAS_WAITING}
          checked={hasWaiting}
          onChange={setHasWaiting}
        />
        <CheckboxField
          label={TEXT.HAS_CHECKOUT}
          checked={hasCheckout}
          onChange={setHasCheckout}
        />
        <CheckboxField
          label={TEXT.CONFIDENTIAL_DEFAULT}
          checked={isConfidential}
          onChange={setIsConfidential}
        />
        <CheckboxField
          label={TEXT.ECONOMY}
          checked={isEconomy}
          onChange={setIsEconomy}
        />
        <p className="text-xs text-muted">{TEXT.ECONOMY_HINT}</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField
            label={TEXT.CANCEL_HOURS}
            type="number"
            min={0}
            value={cancelHours}
            onChange={event => setCancelHours(event.target.value)}
          />
          <TextField
            label={TEXT.LATE_FEE}
            type="number"
            min={0}
            value={lateFee}
            onChange={event => setLateFee(event.target.value)}
          />
          <TextField
            label={TEXT.MAX_RESCHEDULES}
            type="number"
            min={0}
            value={maxMoves}
            onChange={event => setMaxMoves(event.target.value)}
          />
          <TextField
            label={TEXT.OFFER_COUNT}
            type="number"
            min={1}
            value={offers}
            onChange={event => setOffers(event.target.value)}
          />
        </div>
      </fieldset>
      {props.isReadOnly ? null : (
        <FormFooter
          label={TEXT.SAVE}
          isSaving={props.isSaving}
          error={props.error}
        />
      )}
    </form>
  );
}
