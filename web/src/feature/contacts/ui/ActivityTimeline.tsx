'use client';

import { COMMON_TEXT } from '@/shared/constants/common-text';
import { useState, type FormEvent } from 'react';

import type { Activity, ActivityType } from '../hooks/types';
import { Button } from '@/shared/components/base/Button';
import {
  SelectField,
  TextField,
  type SelectOption,
} from '@/shared/components/base/Field';
import { Panel } from '@/shared/components/base/Panel';
import { EmptyState } from '@/shared/components/base/StateViews';
import { formatDateTime } from '@/shared/utils/format';

import { ACTIVITY_LABELS, CONTACTS_TEXT } from '../constants/contacts-text';

const TYPE_OPTIONS = Object.entries(ACTIVITY_LABELS).map(([value, label]) => ({
  value,
  label,
}));

interface ActivityInput {
  type: ActivityType;
  subject: string;
  body: string;
  mentionedUserIds: string[];
}

interface ActivityTimelineProps {
  activities: Activity[];
  users: SelectOption[];
  isLogging: boolean;
  error?: string;
  onLog: (input: ActivityInput, onDone: () => void) => void;
}

export function ActivityTimeline({
  activities,
  users,
  isLogging,
  error,
  onLog,
}: ActivityTimelineProps) {
  const [type, setType] = useState<ActivityType>('call');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [mentions, setMentions] = useState<string[]>([]);
  const userName = (id: string) =>
    users.find(user => user.value === id)?.label ?? '';

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    onLog(
      {
        type,
        subject,
        body,
        mentionedUserIds: type === 'note' ? mentions : [],
      },
      () => {
        setSubject('');
        setBody('');
        setMentions([]);
      }
    );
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
        {type === 'note' && users.length > 0 ? (
          <fieldset className="flex flex-col gap-1 sm:col-span-3">
            <legend className="text-sm font-bold">
              {CONTACTS_TEXT.MENTION}
            </legend>
            <div className="flex flex-wrap gap-x-4">
              {users.map(user => (
                <label
                  key={user.value}
                  className="flex min-h-6 items-center gap-2 text-sm"
                >
                  <input
                    type="checkbox"
                    checked={mentions.includes(user.value)}
                    onChange={event =>
                      setMentions(current =>
                        event.target.checked
                          ? [...current, user.value]
                          : current.filter(id => id !== user.value)
                      )
                    }
                    className="size-6 focus-visible:outline-2 focus-visible:outline-accent"
                  />
                  {user.label}
                </label>
              ))}
            </div>
          </fieldset>
        ) : null}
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
              {activity.mentionedUserIds.length > 0 ? (
                <p className="text-xs text-muted">
                  {CONTACTS_TEXT.MENTIONED}{' '}
                  {activity.mentionedUserIds
                    .map(userName)
                    .join(COMMON_TEXT.LIST_SEPARATOR)}
                </p>
              ) : null}
            </li>
          ))}
        </ol>
      )}
    </Panel>
  );
}
