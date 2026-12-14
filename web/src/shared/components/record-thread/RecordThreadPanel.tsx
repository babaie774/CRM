'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { TextAreaField } from '@/shared/components/base/Field';
import { Panel } from '@/shared/components/base/Panel';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { RECORD_THREAD_TEXT as TEXT } from '@/shared/constants/record-thread-text';
import type { RecordThreadState } from '@/shared/hooks/useRecordThread';
import { formatDateTime } from '@/shared/utils/format';

/** Messages under one record, for the panel and the portal (25.25). */
export function RecordThreadPanel({ thread }: { thread: RecordThreadState }) {
  const [body, setBody] = useState('');

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!body.trim()) return;
    thread.send.run({ ...thread.ref, body: body.trim() }, () => setBody(''));
  };

  return (
    <Panel title={TEXT.TITLE}>
      {thread.isLoading ? <LoadingRows /> : null}
      {thread.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
      {!thread.isLoading && !thread.hasError && thread.messages.length === 0 ? (
        <EmptyState text={TEXT.EMPTY} />
      ) : null}
      <ol className="flex flex-col gap-2">
        {thread.messages.map(message => (
          <li
            key={message.id}
            className={`flex max-w-[85%] flex-col rounded-lg px-3 py-2 text-sm ${
              message.author === thread.mySide
                ? 'self-end bg-good-soft'
                : 'self-start bg-page'
            }`}
          >
            <span className="text-xs font-bold text-muted">
              {message.authorName ??
                (message.author === 'customer' ? TEXT.CUSTOMER : TEXT.STAFF)}
            </span>
            <span className="whitespace-pre-wrap">{message.body}</span>
            <span className="text-xs text-muted">
              {formatDateTime(message.createdAt)}
            </span>
          </li>
        ))}
      </ol>
      <form onSubmit={submit} className="mt-3 flex flex-col gap-2">
        <TextAreaField
          label={TEXT.MESSAGE}
          rows={2}
          value={body}
          onChange={event => setBody(event.target.value)}
        />
        {thread.send.error ? (
          <p role="alert" className="text-sm text-danger">
            {thread.send.error}
          </p>
        ) : null}
        <div>
          <Button
            type="submit"
            isBusy={thread.send.isBusy}
            disabled={!body.trim()}
          >
            {TEXT.SEND}
          </Button>
        </div>
      </form>
    </Panel>
  );
}
