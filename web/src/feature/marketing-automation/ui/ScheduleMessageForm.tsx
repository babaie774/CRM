'use client';

import { useState, type FormEvent } from 'react';

import {
  SelectField,
  TextField,
  type SelectOption,
} from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';

import { MESSAGE_TEXT as TEXT } from '../constants/automation-text';
import type { ScheduleMessageInput } from '../hooks/types';

interface ScheduleMessageFormProps {
  segments: SelectOption[];
  templates: SelectOption[];
  campaigns: SelectOption[];
  isSaving: boolean;
  error?: string;
  onSubmit: (input: ScheduleMessageInput) => void;
}

const DEFAULT_VARIANT_PERCENT = 20;
const MS_IN_HOUR = 3_600_000;

/** One hour from now, as a datetime-local value in the browser's zone. */
const inAnHour = () => {
  const at = new Date(Date.now() + MS_IN_HOUR);
  return new Date(at.getTime() - at.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 16);
};

export function ScheduleMessageForm(props: ScheduleMessageFormProps) {
  const [name, setName] = useState('');
  const [campaignId, setCampaignId] = useState('');
  const [segmentId, setSegmentId] = useState('');
  const [templateId, setTemplateId] = useState('');
  const [variantTemplateId, setVariantTemplateId] = useState('');
  const [variantPercent, setVariantPercent] = useState(
    String(DEFAULT_VARIANT_PERCENT)
  );
  const [scheduledAt, setScheduledAt] = useState(inAnHour);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    props.onSubmit({
      name: name.trim(),
      campaignId: campaignId || null,
      segmentId,
      templateId,
      variantTemplateId: variantTemplateId || null,
      variantPercent: variantTemplateId
        ? Number(variantPercent.replace(/\D/g, '')) || 0
        : 0,
      scheduledAt: new Date(scheduledAt).toISOString(),
    });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <TextField
        label={TEXT.NAME}
        value={name}
        required
        onChange={event => setName(event.target.value)}
      />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <SelectField
          label={TEXT.SEGMENT}
          placeholder={TEXT.CHOOSE}
          required
          options={props.segments}
          value={segmentId}
          onChange={event => setSegmentId(event.target.value)}
        />
        <SelectField
          label={TEXT.CAMPAIGN}
          placeholder={TEXT.NO_CAMPAIGN}
          options={props.campaigns}
          value={campaignId}
          onChange={event => setCampaignId(event.target.value)}
        />
        <SelectField
          label={TEXT.TEMPLATE}
          placeholder={TEXT.CHOOSE}
          required
          options={props.templates}
          value={templateId}
          onChange={event => setTemplateId(event.target.value)}
        />
        <SelectField
          label={TEXT.VARIANT}
          placeholder={TEXT.NO_VARIANT}
          options={props.templates.filter(item => item.value !== templateId)}
          value={variantTemplateId}
          onChange={event => setVariantTemplateId(event.target.value)}
        />
        {variantTemplateId ? (
          <TextField
            label={TEXT.VARIANT_PERCENT}
            hint={TEXT.VARIANT_HINT}
            inputMode="numeric"
            dir="ltr"
            value={variantPercent}
            onChange={event => setVariantPercent(event.target.value)}
          />
        ) : null}
        <TextField
          label={TEXT.SCHEDULED_AT}
          type="datetime-local"
          dir="ltr"
          required
          value={scheduledAt}
          onChange={event => setScheduledAt(event.target.value)}
        />
      </div>
      <FormFooter
        label={TEXT.SAVE}
        isSaving={props.isSaving}
        error={props.error}
      />
    </form>
  );
}
