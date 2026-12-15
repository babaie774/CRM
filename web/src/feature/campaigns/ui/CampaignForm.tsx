'use client';

import { useState, type FormEvent } from 'react';

import type { SaveCampaignInput } from '../hooks/types';
import { Button } from '@/shared/components/base/Button';
import {
  SelectField,
  TextAreaField,
  TextField,
} from '@/shared/components/base/Field';

import {
  CAMPAIGN_CHANNEL_LABELS,
  CAMPAIGN_STATUS_LABELS,
  CAMPAIGNS_TEXT,
} from '../constants/campaigns-text';
import {
  fromFormValues,
  type CampaignFormValues,
} from '../utils/campaign-form.utils';

interface CampaignFormProps {
  initial: CampaignFormValues;
  isSaving: boolean;
  error?: string;
  onSubmit: (input: SaveCampaignInput) => void;
}

const toOptions = (labels: Record<string, string>) =>
  Object.entries(labels).map(([value, label]) => ({ value, label }));

const CHANNEL_OPTIONS = toOptions(CAMPAIGN_CHANNEL_LABELS);
const STATUS_OPTIONS = toOptions(CAMPAIGN_STATUS_LABELS);

export function CampaignForm(props: CampaignFormProps) {
  const [values, setValues] = useState<CampaignFormValues>(props.initial);
  const set = (changes: Partial<CampaignFormValues>) =>
    setValues(current => ({ ...current, ...changes }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    props.onSubmit(fromFormValues(values));
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <TextField
        label={CAMPAIGNS_TEXT.NAME}
        value={values.name}
        onChange={event => set({ name: event.target.value })}
        required
      />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <SelectField
          label={CAMPAIGNS_TEXT.CHANNEL}
          options={CHANNEL_OPTIONS}
          value={values.channel}
          onChange={event =>
            set({
              channel: event.target.value as CampaignFormValues['channel'],
            })
          }
        />
        <SelectField
          label={CAMPAIGNS_TEXT.STATUS}
          options={STATUS_OPTIONS}
          value={values.status}
          onChange={event =>
            set({ status: event.target.value as CampaignFormValues['status'] })
          }
        />
        <TextField
          label={CAMPAIGNS_TEXT.STARTS_ON}
          type="date"
          value={values.startsOn}
          onChange={event => set({ startsOn: event.target.value })}
        />
        <TextField
          label={CAMPAIGNS_TEXT.ENDS_ON}
          type="date"
          value={values.endsOn}
          onChange={event => set({ endsOn: event.target.value })}
        />
        <TextField
          label={CAMPAIGNS_TEXT.BUDGET}
          inputMode="numeric"
          dir="ltr"
          value={values.budgetTomans}
          onChange={event =>
            set({ budgetTomans: event.target.value.replace(/\D/g, '') })
          }
        />
        <TextField
          label={CAMPAIGNS_TEXT.UTM}
          dir="ltr"
          value={values.utmCampaign}
          hint={CAMPAIGNS_TEXT.UTM_HINT}
          onChange={event => set({ utmCampaign: event.target.value })}
        />
      </div>
      <TextField
        label={CAMPAIGNS_TEXT.AUDIENCE}
        value={values.targetAudience}
        hint={CAMPAIGNS_TEXT.AUDIENCE_HINT}
        onChange={event => set({ targetAudience: event.target.value })}
      />
      <TextAreaField
        label={CAMPAIGNS_TEXT.NOTES}
        value={values.notes}
        onChange={event => set({ notes: event.target.value })}
      />
      {props.error ? (
        <p role="alert" className="text-sm text-danger">
          {props.error}
        </p>
      ) : null}
      <div className="flex justify-end">
        <Button type="submit" isBusy={props.isSaving}>
          {CAMPAIGNS_TEXT.SAVE}
        </Button>
      </div>
    </form>
  );
}
