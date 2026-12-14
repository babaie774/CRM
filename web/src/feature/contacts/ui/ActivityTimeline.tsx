'use client';

import { useState, type FormEvent } from 'react';

import type { Activity, ActivityType } from '../hooks/types';
import { Button } from '@/shared/components/base/Button';
import { SelectField, TextField } from '@/shared/components/base/Field';
import { Panel } from '@/shared/components/base/Panel';
import { EmptyState } from '@/shared/components/base/StateViews';
import { formatDateTime } from '@/shared/utils/format';

import { ACTIVITY_LABELS, CONTACTS_TEXT } from '../constants/contacts-text';

const TYPE_OPTIONS = Object.entries(ACTIVITY_LABELS).map(([value, label]) => ({
  value,
  label,
}));

interface ActivityTimelineProps {
  activities: Activity[];
  isLogging: boolean;
  error?: string;
  onLog: (
    input: { type: ActivityType; subject: string; body: string },
    onDone: () => void
  ) => void;
}

export function ActivityTimeline({
  activities,
  isLogging,
  error,
  onLog,
}: ActivityTimelineProps) {
  const [type, setType] = useState<ActivityType>('call');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    onLog({ type, subject, body }, () => {
      setSubject('');
      setBody('');
    });
  };

  return (
    <Panel title={CONTACTS_TEXT.TIMELINE}>
      <form
        onSubmit={onSubmit}
        className="mb-4 grid grid-cols-1 gap-3 border-b border-line pb-4 sm:grid-cols-3"
      >
        <SelectField
          label={CONTACTS_TEXT.ACTIVITY_TYPE}
          options={TYPE_OPTIONS}
          value={type}
          onChange={event => setType(event.target.value as ActivityType)}
        />
        <div className="sm:col-span-2">
          <TextField
            label={CONTACTS_TEXT.SUBJECT}
            value={subject}
            onChange={event => setSubject(event.target.value)}
            required
          />
        </div>
        <div className="sm:col-span-3">
          <TextField
            label={CONTACTS_TEXT.BODY}
            value={body}
            onChange={event => setBody(event.target.value)}
          />
        </div>
        {error ? (
          <p role="alert" className="text-sm text-danger sm:col-span-3">
            {error}
          </p>
        ) : null}
        <div className="flex justify-end sm:col-span-3">
          <Button type="submit" isBusy={isLogging}>
            {CONTACTS_TEXT.LOG}
          </Button>
        </div>
      </form>
      {activities.length === 0 ? (
        <EmptyState text={CONTACTS_TEXT.NO_TIMELINE} />
      ) : (
        <ol className="flex flex-col gap-3">
          {activities.map(activity => (
            <li key={activity.id} className="border-s-2 border-accent ps-3">
              <p className="text-xs text-muted">
                {ACTIVITY_LABELS[activity.type]} ·{' '}
                {formatDateTime(activity.occurredAt)}
                {activity.ownerName ? ` · ${activity.ownerName}` : ''}
              </p>
              {activity.subject ? (
                <p className="text-sm font-bold">{activity.subject}</p>
              ) : null}
              {activity.body ? (
                <p className="text-sm">{activity.body}</p>
              ) : null}
            </li>
          ))}
        </ol>
      )}
    </Panel>
  );
}
