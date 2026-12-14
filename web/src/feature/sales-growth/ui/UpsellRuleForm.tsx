'use client';

import { useState, type FormEvent } from 'react';

import {
  CheckboxField,
  SelectField,
  TextAreaField,
  TextField,
} from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';

import { UPSELL_TEXT as TEXT } from '../constants/upsell-text';
import type { SaveUpsellRuleInput, UpsellRule } from '../hooks/types';

interface UpsellRuleFormProps {
  rule?: UpsellRule;
  productOptions: { value: string; label: string }[];
  isSaving: boolean;
  error?: string;
  onSubmit: (input: SaveUpsellRuleInput) => void;
}

const MAX_DELAY_DAYS = 365;

export function UpsellRuleForm(props: UpsellRuleFormProps) {
  const { rule } = props;
  const [name, setName] = useState(rule?.name ?? '');
  const [trigger, setTrigger] = useState(rule?.triggerProductId ?? '');
  const [offer, setOffer] = useState(rule?.offerProductId ?? '');
  const [delay, setDelay] = useState(String(rule?.delayDays ?? 0));
  const [pitch, setPitch] = useState(rule?.pitch ?? '');
  const [isActive, setActive] = useState(rule?.isActive ?? true);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    props.onSubmit({
      name: name.trim(),
      triggerProductId: trigger,
      offerProductId: offer,
      delayDays: Math.min(Number(delay) || 0, MAX_DELAY_DAYS),
      pitch: pitch.trim() || null,
      isActive,
    });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <TextField
          label={TEXT.NAME}
          required
          value={name}
          onChange={event => setName(event.target.value)}
        />
        <TextField
          label={TEXT.DELAY}
          type="number"
          min={0}
          max={MAX_DELAY_DAYS}
          dir="ltr"
          required
          value={delay}
          onChange={event => setDelay(event.target.value)}
        />
        <SelectField
          label={TEXT.TRIGGER}
          required
          placeholder={TEXT.CHOOSE}
          options={props.productOptions}
          value={trigger}
          onChange={event => setTrigger(event.target.value)}
        />
        <SelectField
          label={TEXT.OFFER_PRODUCT}
          required
          placeholder={TEXT.CHOOSE}
          options={props.productOptions}
          value={offer}
          onChange={event => setOffer(event.target.value)}
        />
      </div>
      <TextAreaField
        label={TEXT.RULE_PITCH}
        rows={2}
        value={pitch}
        onChange={event => setPitch(event.target.value)}
      />
      <CheckboxField
        label={TEXT.IS_ACTIVE}
        checked={isActive}
        onChange={setActive}
      />
      <FormFooter
        label={TEXT.SAVE}
        isSaving={props.isSaving}
        error={props.error}
      />
    </form>
  );
}
