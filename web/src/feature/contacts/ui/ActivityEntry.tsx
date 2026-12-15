'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { ConfirmModal } from '@/shared/components/base/ConfirmModal';
import { TextField } from '@/shared/components/base/Field';
import { COMMON_TEXT } from '@/shared/constants/common-text';
import { formatDateTime } from '@/shared/utils/format';

import { ACTIVITY_LABELS, CONTACTS_TEXT } from '../constants/contacts-text';
import type { Activity } from '../hooks/types';
import { useActivityEntry } from '../hooks/useActivityEntry';

interface ActivityEntryProps {
  activity: Activity;
  userName: (id: string) => string;
}

/** One timeline entry, with edit and delete for its author or a manager. */
export function ActivityEntry({ activity, userName }: ActivityEntryProps) {
  const entry = useActivityEntry(activity);
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [subject, setSubject] = useState(activity.subject ?? '');
  const [body, setBody] = useState(activity.body ?? '');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    entry.save({ subject, body }, () => setIsEditing(false));
  };

  return (
    <li className="border-s-2 border-accent ps-3">
      <p className="text-xs text-muted">
        {ACTIVITY_LABELS[activity.type]} · {formatDateTime(activity.occurredAt)}
        {activity.ownerName ? ` · ${activity.ownerName}` : ''}
      </p>
      {isEditing ? (
        <form onSubmit={submit} className="mt-2 flex flex-col gap-2">
          <TextField
            label={CONTACTS_TEXT.SUBJECT}
            value={subject}
            required
            onChange={event => setSubject(event.target.value)}
          />
          <TextField
            label={CONTACTS_TEXT.BODY}
            value={body}
            onChange={event => setBody(event.target.value)}
          />
          {entry.error ? (
            <p role="alert" className="text-sm text-danger">
              {entry.error}
            </p>
          ) : null}
          <div className="flex gap-2">
            <Button type="submit" isBusy={entry.isSaving}>
              {CONTACTS_TEXT.ACTIVITY_SAVE}
            </Button>
            <Button variant="secondary" onClick={() => setIsEditing(false)}>
              {CONTACTS_TEXT.ACTIVITY_CANCEL}
            </Button>
          </div>
        </form>
      ) : (
        <>
          {activity.subject ? (
            <p className="text-sm font-bold">{activity.subject}</p>
          ) : null}
          {activity.body ? <p className="text-sm">{activity.body}</p> : null}
          {activity.outcome ? (
            <p className="text-xs">{activity.outcome}</p>
          ) : null}
          {activity.mentionedUserIds.length > 0 ? (
            <p className="text-xs text-muted">
              {CONTACTS_TEXT.MENTIONED}{' '}
              {activity.mentionedUserIds
                .map(userName)
                .join(COMMON_TEXT.LIST_SEPARATOR)}
            </p>
          ) : null}
          {entry.canEdit ? (
            <div className="mt-1 flex gap-2">
              <Button variant="ghost" onClick={() => setIsEditing(true)}>
                {CONTACTS_TEXT.ACTIVITY_EDIT}
              </Button>
              <Button variant="ghost" onClick={() => setIsDeleting(true)}>
                {CONTACTS_TEXT.ACTIVITY_DELETE}
              </Button>
            </div>
          ) : null}
        </>
      )}
      <ConfirmModal
        title={CONTACTS_TEXT.ACTIVITY_DELETE}
        message={CONTACTS_TEXT.ACTIVITY_DELETE_CONFIRM}
        confirmLabel={CONTACTS_TEXT.ACTIVITY_DELETE}
        isOpen={isDeleting}
        isBusy={entry.remove.isBusy}
        error={entry.remove.error}
        onConfirm={() =>
          entry.remove.run(activity.id, () => setIsDeleting(false))
        }
        onClose={() => setIsDeleting(false)}
      />
    </li>
  );
}
