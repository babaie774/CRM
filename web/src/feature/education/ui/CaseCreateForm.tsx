'use client';

import { useState, type FormEvent } from 'react';

import {
  SelectField,
  TextAreaField,
  TextField,
  type SelectOption,
} from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { SearchSelect } from '@/shared/components/base/SearchSelect';
import { useContactOptions } from '@/shared/hooks/useContactOptions';
import { todayInputDate } from '@/shared/utils/format';

import {
  CASE_TYPE_LABELS,
  EDU_TEXT as TEXT,
  TIER_LABELS,
  toOptions,
} from '../constants/education-text';
import type { CaseTier, CaseType, CreateCaseInput } from '../hooks/types';

import { toNumber } from './education-ui';

interface CaseCreateFormProps {
  users: SelectOption[];
  intakeTemplates: Partial<Record<CaseType, string[]>>;
  isSaving: boolean;
  error?: string;
  onSubmit: (input: CreateCaseInput) => void;
}

const DEFAULT_SESSIONS = 4;
const DEFAULT_FOLLOW_UPS = 8;

export function CaseCreateForm(props: CaseCreateFormProps) {
  const contacts = useContactOptions();
  const [caseType, setCaseType] = useState<CaseType>('education');
  const [title, setTitle] = useState('');
  const [tier, setTier] = useState<CaseTier>('standard');
  const [counselor, setCounselor] = useState('');
  const [assistant, setAssistant] = useState('');
  const [supervisor, setSupervisor] = useState('');
  const [sessions, setSessions] = useState(String(DEFAULT_SESSIONS));
  const [followUps, setFollowUps] = useState(String(DEFAULT_FOLLOW_UPS));
  const [startsOn, setStartsOn] = useState(todayInputDate());
  const [endsOn, setEndsOn] = useState('');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const questions = props.intakeTemplates[caseType] ?? [];
  const noneOption = [{ value: '', label: TEXT.NONE }, ...props.users];

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!contacts.selected) return;
    props.onSubmit({
      contactId: contacts.selected.value,
      caseType,
      title: title.trim(),
      tier,
      counselorUserId: counselor,
      assistantUserId: assistant || null,
      supervisorUserId: supervisor || null,
      sessionsPerMonth: toNumber(sessions),
      followUpsPerMonth: toNumber(followUps),
      startsOn,
      endsOn: endsOn || null,
      intake: Object.fromEntries(
        questions
          .map(question => [question, (answers[question] ?? '').trim()])
          .filter(([, answer]) => answer)
      ),
    });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <SearchSelect
        label={TEXT.STUDENT}
        options={contacts.options}
        selected={contacts.selected}
        emptyText={TEXT.NO_CONTACT}
        onSearch={contacts.setSearch}
        onSelect={contacts.setSelected}
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <SelectField
          label={TEXT.TYPE}
          options={toOptions(CASE_TYPE_LABELS)}
          value={caseType}
          onChange={event => setCaseType(event.target.value as CaseType)}
        />
        <SelectField
          label={TEXT.TIER}
          options={toOptions(TIER_LABELS)}
          value={tier}
          onChange={event => setTier(event.target.value as CaseTier)}
        />
      </div>
      <TextField
        label={TEXT.TITLE}
        required
        value={title}
        onChange={event => setTitle(event.target.value)}
      />
      <div className="grid gap-3 sm:grid-cols-3">
        <SelectField
          label={TEXT.COUNSELOR}
          required
          placeholder={TEXT.COUNSELOR}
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
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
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
        <TextField
          label={TEXT.START}
          type="date"
          required
          value={startsOn}
          onChange={event => setStartsOn(event.target.value)}
        />
        <TextField
          label={TEXT.END}
          type="date"
          value={endsOn}
          onChange={event => setEndsOn(event.target.value)}
        />
      </div>
      {questions.length > 0 ? (
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-2 text-sm font-bold">{TEXT.INTAKE}</legend>
          {questions.map(question => (
            <TextAreaField
              key={question}
              label={question}
              rows={2}
              value={answers[question] ?? ''}
              onChange={event =>
                setAnswers(current => ({
                  ...current,
                  [question]: event.target.value,
                }))
              }
            />
          ))}
        </fieldset>
      ) : null}
      <FormFooter
        label={TEXT.CREATE}
        isSaving={props.isSaving}
        error={props.error}
      />
    </form>
  );
}
