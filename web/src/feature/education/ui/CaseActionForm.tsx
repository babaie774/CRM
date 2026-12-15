'use client';

import { useState, type FormEvent } from 'react';

import {
  SelectField,
  TextAreaField,
  TextField,
  type SelectOption,
} from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';

import {
  EDU_TEXT as TEXT,
  TIER_LABELS,
  toOptions,
} from '../constants/education-text';
import type { CaseTier, ServiceCaseFile } from '../hooks/types';

import { toNumber } from './education-ui';

export type CaseActionKind =
  'transfer' | 'suspend' | 'renew' | 'tier' | 'close';

export const ACTION_LABELS: Record<CaseActionKind, string> = {
  transfer: TEXT.TRANSFER,
  suspend: TEXT.SUSPEND,
  renew: TEXT.RENEW,
  tier: TEXT.CHANGE_TIER,
  close: TEXT.CLOSE,
};

interface CaseActionFormProps {
  kind: CaseActionKind;
  file: ServiceCaseFile;
  users: SelectOption[];
  isSaving: boolean;
  error?: string;
  onSubmit: (body: Record<string, unknown>) => void;
}

/** One form for the five file actions; each sends only its own fields. */
export function CaseActionForm({ kind, file, ...props }: CaseActionFormProps) {
  const [counselor, setCounselor] = useState(file.counselorUserId);
  const [assistant, setAssistant] = useState(file.assistantUserId ?? '');
  const [supervisor, setSupervisor] = useState(file.supervisorUserId ?? '');
  const [date, setDate] = useState(kind === 'renew' ? (file.endsOn ?? '') : '');
  const [tier, setTier] = useState<CaseTier>(file.tier);
  const [sessions, setSessions] = useState(String(file.sessionsPerMonth));
  const [followUps, setFollowUps] = useState(String(file.followUpsPerMonth));
  const [note, setNote] = useState('');
  const noneOption = [{ value: '', label: TEXT.NONE }, ...props.users];
  const cleanNote = note.trim() || undefined;

  const bodies: Record<CaseActionKind, () => Record<string, unknown>> = {
    transfer: () => ({
      counselorUserId: counselor,
      assistantUserId: assistant || null,
      supervisorUserId: supervisor || null,
      note: cleanNote,
    }),
    suspend: () => ({ until: date || undefined, note: note.trim() }),
    renew: () => ({ endsOn: date, note: cleanNote }),
    tier: () => ({
      tier,
      sessionsPerMonth: toNumber(sessions),
      followUpsPerMonth: toNumber(followUps),
      note: cleanNote,
    }),
    close: () => ({ reason: note.trim() }),
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    props.onSubmit(bodies[kind]());
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      {kind === 'transfer' ? (
        <>
          <SelectField
            label={TEXT.COUNSELOR}
            options={props.users}
            value={counselor}
            onChange={event => setCounselor(event.target.value)}
          />
          <SelectField
            label={TEXT.ASSISTANT}
            options={noneOption}
            value={assistant}
            onChange={event => setAssistant(event.target.value)}
          />
          <SelectField
            label={TEXT.SUPERVISOR}
            options={noneOption}
            value={supervisor}
            onChange={event => setSupervisor(event.target.value)}
          />
        </>
      ) : null}
      {kind === 'suspend' || kind === 'renew' ? (
        <TextField
          label={kind === 'renew' ? TEXT.NEW_END : TEXT.UNTIL}
          type="date"
          required={kind === 'renew'}
          value={date}
          onChange={event => setDate(event.target.value)}
        />
      ) : null}
      {kind === 'tier' ? (
        <>
          <SelectField
            label={TEXT.TIER}
            options={toOptions(TIER_LABELS)}
            value={tier}
            onChange={event => setTier(event.target.value as CaseTier)}
          />
          <TextField
            label={TEXT.SESSIONS_PER_MONTH}
            type="number"
            min={0}
            value={sessions}
            onChange={event => setSessions(event.target.value)}
          />
          <TextField
            label={TEXT.FOLLOW_UPS_PER_MONTH}
            type="number"
            min={0}
            value={followUps}
            onChange={event => setFollowUps(event.target.value)}
          />
        </>
      ) : null}
      <TextAreaField
        label={kind === 'close' ? TEXT.REASON : TEXT.NOTE}
        required={kind === 'close' || kind === 'suspend'}
        rows={2}
        value={note}
        onChange={event => setNote(event.target.value)}
      />
      <FormFooter
        label={ACTION_LABELS[kind]}
        isSaving={props.isSaving}
        error={props.error}
      />
    </form>
  );
}
