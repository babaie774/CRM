'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import {
  CheckboxField,
  SelectField,
  TextAreaField,
  TextField,
} from '@/shared/components/base/Field';
import type { SelectOption } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { Panel } from '@/shared/components/base/Panel';

import { SETTINGS_TEXT as TEXT } from '../constants/calls-text';
import type {
  CallCenterSettings,
  CallExtension,
  SaveCallCenterSettingsInput,
} from '../hooks/types';

interface CallSettingsFormProps {
  initial: CallCenterSettings;
  users: SelectOption[];
  isSaving: boolean;
  isSaved: boolean;
  error?: string;
  onSubmit: (input: SaveCallCenterSettingsInput) => void;
}

const toNumber = (value: string, fallback: number) => {
  const parsed = Number(value);
  return value.trim() && !Number.isNaN(parsed) ? parsed : fallback;
};

export function CallSettingsForm(props: CallSettingsFormProps) {
  const { initial } = props;
  const [dialerUrl, setDialerUrl] = useState(initial.dialerUrl ?? '');
  const [dialerToken, setDialerToken] = useState('');
  const [extensions, setExtensions] = useState<CallExtension[]>(
    initial.extensions
  );
  const [missedHours, setMissedHours] = useState(
    String(initial.missedFollowUpHours)
  );
  const [collision, setCollision] = useState(String(initial.collisionMinutes));
  const [isRecording, setIsRecording] = useState(initial.isRecordingEnabled);
  const [retention, setRetention] = useState(
    initial.recordingRetentionDays === null
      ? ''
      : String(initial.recordingRetentionDays)
  );
  const [notice, setNotice] = useState(initial.recordingNotice ?? '');

  const changeRow = (index: number, change: Partial<CallExtension>) =>
    setExtensions(rows =>
      rows.map((row, at) => (at === index ? { ...row, ...change } : row))
    );

  const submit = (event: FormEvent) => {
    event.preventDefault();
    props.onSubmit({
      dialerUrl: dialerUrl.trim() || null,
      ...(dialerToken.trim() ? { dialerToken: dialerToken.trim() } : {}),
      extensions: extensions.filter(row => row.userId && row.extension.trim()),
      missedFollowUpHours: toNumber(missedHours, initial.missedFollowUpHours),
      collisionMinutes: toNumber(collision, initial.collisionMinutes),
      isRecordingEnabled: isRecording,
      recordingRetentionDays: retention.trim() ? toNumber(retention, 0) : null,
      recordingNotice: notice.trim() || null,
    });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <Panel title={TEXT.DIALER}>
        <div className="grid gap-3 md:grid-cols-2">
          <TextField
            label={TEXT.DIALER_URL}
            type="url"
            dir="ltr"
            hint={TEXT.DIALER_URL_HINT}
            value={dialerUrl}
            onChange={event => setDialerUrl(event.target.value)}
          />
          <TextField
            label={TEXT.DIALER_TOKEN}
            type="password"
            autoComplete="off"
            dir="ltr"
            hint={initial.hasDialerToken ? TEXT.DIALER_TOKEN_SET : undefined}
            value={dialerToken}
            onChange={event => setDialerToken(event.target.value)}
          />
        </div>
      </Panel>
      <Panel title={TEXT.EXTENSIONS}>
        <ul className="flex flex-col gap-3">
          {extensions.map((row, index) => (
            <li key={index} className="flex flex-wrap items-end gap-3">
              <SelectField
                label={TEXT.USER}
                options={props.users}
                value={row.userId}
                onChange={event =>
                  changeRow(index, { userId: event.target.value })
                }
              />
              <TextField
                label={TEXT.EXTENSION}
                inputMode="numeric"
                dir="ltr"
                value={row.extension}
                onChange={event =>
                  changeRow(index, { extension: event.target.value })
                }
              />
              <Button
                variant="secondary"
                aria-label={`${TEXT.REMOVE} ${row.extension}`}
                onClick={() =>
                  setExtensions(rows => rows.filter((_, at) => at !== index))
                }
              >
                {TEXT.REMOVE}
              </Button>
            </li>
          ))}
        </ul>
        <Button
          variant="secondary"
          className="mt-3"
          onClick={() =>
            setExtensions(rows => [
              ...rows,
              { userId: props.users[0]?.value ?? '', extension: '' },
            ])
          }
        >
          {TEXT.ADD_EXTENSION}
        </Button>
      </Panel>
      <Panel title={TEXT.RULES}>
        <div className="grid gap-3 md:grid-cols-2">
          <TextField
            label={TEXT.MISSED_HOURS}
            type="number"
            min={1}
            value={missedHours}
            onChange={event => setMissedHours(event.target.value)}
          />
          <TextField
            label={TEXT.COLLISION}
            type="number"
            min={0}
            hint={TEXT.COLLISION_HINT}
            value={collision}
            onChange={event => setCollision(event.target.value)}
          />
        </div>
      </Panel>
      <Panel title={TEXT.PRIVACY}>
        <div className="flex flex-col gap-3">
          <CheckboxField
            label={TEXT.RECORDING_ON}
            checked={isRecording}
            onChange={setIsRecording}
          />
          <TextField
            label={TEXT.RETENTION}
            type="number"
            min={1}
            hint={TEXT.RETENTION_HINT}
            value={retention}
            onChange={event => setRetention(event.target.value)}
          />
          <TextAreaField
            label={TEXT.NOTICE}
            value={notice}
            onChange={event => setNotice(event.target.value)}
          />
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
