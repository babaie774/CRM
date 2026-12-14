'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { CheckboxField, TextField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { Panel } from '@/shared/components/base/Panel';

import { AI_TEXT as TEXT } from '../constants/ai-text';
import { LOCAL_AI_DEFAULTS } from '../constants/local-ai';
import type { AiSettings, QualityCriterion } from '../hooks/types';
import type { useAiSettings } from '../hooks/useAiSettings';

import { Hint } from './ai-ui';

const MAX_CRITERIA = 12;

const nextKey = (rows: QualityCriterion[]) => {
  let index = rows.length + 1;
  while (rows.some(row => row.key === `c_${index}`)) index += 1;
  return `c_${index}`;
};

interface AiSettingsFormProps {
  initial: AiSettings;
  isSaved: boolean;
  save: ReturnType<typeof useAiSettings>['save'];
}

/** Model link and call quality criteria (14.04, 14.09). */
export function AiSettingsForm({
  initial,
  isSaved,
  save,
}: AiSettingsFormProps) {
  const [isEnabled, setIsEnabled] = useState(initial.isEnabled);
  const [baseUrl, setBaseUrl] = useState(initial.baseUrl ?? '');
  const [apiKey, setApiKey] = useState('');
  const [isRemovingKey, setIsRemovingKey] = useState(false);
  const [chatModel, setChatModel] = useState(initial.chatModel ?? '');
  const [transcribeModel, setTranscribeModel] = useState(
    initial.transcribeModel ?? ''
  );
  const [criteria, setCriteria] = useState(initial.qualityCriteria);

  const setRow = (index: number, changes: Partial<QualityCriterion>) =>
    setCriteria(rows =>
      rows.map((row, at) => (at === index ? { ...row, ...changes } : row))
    );

  const fillLocal = () => {
    setBaseUrl(LOCAL_AI_DEFAULTS.baseUrl);
    setChatModel(LOCAL_AI_DEFAULTS.chatModel);
    setTranscribeModel(LOCAL_AI_DEFAULTS.transcribeModel);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    save.run({
      isEnabled,
      baseUrl: baseUrl.trim() || null,
      apiKey: isRemovingKey ? null : apiKey.trim() || undefined,
      chatModel: chatModel.trim() || null,
      transcribeModel: transcribeModel.trim() || null,
      qualityCriteria: criteria.map(row => ({
        ...row,
        label: row.label.trim(),
      })),
    });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <Panel title={TEXT.SETTINGS_TITLE}>
        <div className="flex flex-col gap-3">
          <CheckboxField
            label={TEXT.ENABLED}
            checked={isEnabled}
            onChange={setIsEnabled}
          />
          <TextField
            label={TEXT.BASE_URL}
            type="url"
            dir="ltr"
            placeholder="https://api.example.ir/v1"
            value={baseUrl}
            onChange={event => setBaseUrl(event.target.value)}
          />
          <div className="flex flex-col items-start gap-1">
            <Button type="button" variant="secondary" onClick={fillLocal}>
              {TEXT.USE_LOCAL}
            </Button>
            <Hint>{TEXT.LOCAL_HINT}</Hint>
          </div>
          <TextField
            label={TEXT.API_KEY}
            type="password"
            dir="ltr"
            autoComplete="off"
            hint={initial.hasApiKey ? TEXT.API_KEY_SAVED : undefined}
            value={apiKey}
            onChange={event => setApiKey(event.target.value)}
          />
          {initial.hasApiKey ? (
            <CheckboxField
              label={TEXT.REMOVE_KEY}
              checked={isRemovingKey}
              onChange={setIsRemovingKey}
            />
          ) : null}
          <div className="grid gap-3 sm:grid-cols-2">
            <TextField
              label={TEXT.CHAT_MODEL}
              dir="ltr"
              value={chatModel}
              onChange={event => setChatModel(event.target.value)}
            />
            <TextField
              label={TEXT.TRANSCRIBE_MODEL}
              dir="ltr"
              value={transcribeModel}
              onChange={event => setTranscribeModel(event.target.value)}
            />
          </div>
        </div>
      </Panel>
      <Panel title={TEXT.CRITERIA}>
        <div className="flex flex-col gap-3">
          <Hint>{TEXT.CRITERIA_HINT}</Hint>
          {criteria.map((row, index) => (
            <div
              key={row.key}
              className="grid grid-cols-1 items-end gap-2 sm:grid-cols-[minmax(0,1fr)_8rem_auto]"
            >
              <TextField
                label={TEXT.CRITERION}
                value={row.label}
                required
                maxLength={80}
                onChange={event => setRow(index, { label: event.target.value })}
              />
              <TextField
                label={TEXT.WEIGHT}
                type="number"
                min={1}
                max={10}
                value={String(row.weight)}
                onChange={event =>
                  setRow(index, { weight: Number(event.target.value) || 1 })
                }
              />
              <Button
                variant="ghost"
                className="justify-self-start"
                onClick={() =>
                  setCriteria(rows => rows.filter((_, at) => at !== index))
                }
              >
                {TEXT.REMOVE}
              </Button>
            </div>
          ))}
          {criteria.length < MAX_CRITERIA ? (
            <div>
              <Button
                variant="secondary"
                onClick={() =>
                  setCriteria(rows => [
                    ...rows,
                    { key: nextKey(rows), label: '', weight: 1 },
                  ])
                }
              >
                {TEXT.ADD_CRITERION}
              </Button>
            </div>
          ) : null}
        </div>
      </Panel>
      {isSaved && !save.isBusy ? (
        <p role="status" className="text-sm">
          {TEXT.SAVED}
        </p>
      ) : null}
      <FormFooter label={TEXT.SAVE} isSaving={save.isBusy} error={save.error} />
    </form>
  );
}
