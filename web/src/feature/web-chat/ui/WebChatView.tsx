'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { TextAreaField } from '@/shared/components/base/Field';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';
import { formatTime } from '@/shared/utils/format';

import { WEB_CHAT_TEXT as TEXT } from '../constants/web-chat-text';
import { useWebChat } from '../hooks/useWebChat';

/** The chat box a business puts on its website (06.01, 25.x). */
export function WebChatView({ token }: { token: string }) {
  const page = useWebChat(token);
  const [text, setText] = useState('');

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!text.trim() || !page.visitorId) return;
    page.send.run({ visitorId: page.visitorId, text: text.trim() }, () =>
      setText('')
    );
  };

  if (page.hasError) return <ErrorNote text={TEXT.LOAD_ERROR} />;
  if (page.isLoading || !page.chat) return <LoadingRows />;
  const messages = page.chat.messages;

  return (
    <div className="flex h-full flex-col gap-3">
      <h1 className="text-lg font-bold">{page.chat.channelName}</h1>
      <ol
        aria-label={TEXT.HISTORY}
        aria-live="polite"
        className="flex min-h-48 flex-1 flex-col gap-2 overflow-y-auto"
      >
        {messages.length === 0 ? (
          <li className="max-w-[85%] self-start rounded-lg bg-page px-3 py-2 text-sm">
            {page.chat.greeting ?? TEXT.EMPTY}
          </li>
        ) : null}
        {messages.map(message => (
          <li
            key={message.id}
            className={`flex max-w-[85%] flex-col rounded-lg px-3 py-2 text-sm ${
              message.isMine ? 'self-end bg-good-soft' : 'self-start bg-page'
            }`}
          >
            <span className="sr-only">
              {message.isMine ? TEXT.YOU : TEXT.TEAM}:
            </span>
            <span className="whitespace-pre-wrap">{message.body}</span>
            <span className="text-xs text-muted">
              {formatTime(message.createdAt)}
            </span>
          </li>
        ))}
      </ol>
      <form onSubmit={submit} className="flex flex-col gap-2">
        <TextAreaField
          label={TEXT.MESSAGE}
          rows={2}
          value={text}
          onChange={event => setText(event.target.value)}
        />
        {page.send.error ? (
          <p role="alert" className="text-sm text-danger">
            {page.send.error}
          </p>
        ) : null}
        <div>
          <Button
            type="submit"
            isBusy={page.send.isBusy}
            disabled={!text.trim()}
          >
            {TEXT.SEND}
          </Button>
        </div>
      </form>
    </div>
  );
}
