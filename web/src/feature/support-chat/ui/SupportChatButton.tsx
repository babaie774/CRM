'use client';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { Modal } from '@/shared/components/base/Modal';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { ChatMessages } from '@/shared/components/chat/ChatMessages';
import { ChatReplyForm } from '@/shared/components/chat/ChatReplyForm';
import { formatDateTime } from '@/shared/utils/format';

import {
  STATUS_LABELS,
  SUPPORT_BODY_MAX,
  SUPPORT_CHAT_TEXT as TEXT,
} from '../constants/support-chat-text';
import type { SupportThreadDetail } from '../hooks/types';
import { useSupportChat } from '../hooks/useSupportChat';

import { SupportNewThread } from './SupportNewThread';

type Chat = ReturnType<typeof useSupportChat>;

function ThreadList({ chat }: { chat: Chat }) {
  if (chat.isLoadingThreads) return <LoadingRows />;
  if (chat.hasThreadsError) return <ErrorNote text={TEXT.LOAD_ERROR} />;
  if (!chat.threads.length) return <EmptyState text={TEXT.NO_THREADS} />;
  return (
    <ul className="divide-y divide-line">
      {chat.threads.map(thread => (
        <li key={thread.id}>
          <button
            type="button"
            onClick={() => chat.showThread(thread.id)}
            className="flex min-h-11 w-full flex-wrap items-center justify-between gap-2 py-2 text-start text-sm hover:bg-page focus-visible:outline-2 focus-visible:outline-accent"
          >
            <span className="font-bold">{thread.subject}</span>
            <span className="flex items-center gap-2 text-xs text-muted">
              {thread.isUnread ? (
                <Chip label={TEXT.NEW_ANSWER} tone="info" />
              ) : null}
              {STATUS_LABELS[thread.status]} ·{' '}
              {formatDateTime(thread.lastMessageAt)}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function ThreadView({
  chat,
  thread,
}: {
  chat: Chat;
  thread: SupportThreadDetail;
}) {
  return (
    <div className="grid gap-3">
      <h3 className="font-bold">{thread.subject}</h3>
      <ChatMessages
        items={thread.messages.map(message => ({
          id: message.id,
          isMine: message.side === 'customer',
          author: message.side === 'customer' ? TEXT.YOU : TEXT.SUPPORT,
          body: message.body,
          createdAt: message.createdAt,
        }))}
      />
      {thread.status === 'closed' ? (
        <p className="text-sm text-muted">{TEXT.CLOSED_NOTE}</p>
      ) : (
        <ChatReplyForm
          label={TEXT.REPLY}
          submitLabel={TEXT.SEND}
          maxLength={SUPPORT_BODY_MAX}
          isBusy={chat.isReplying}
          error={chat.replyError}
          onSend={chat.reply}
        />
      )}
    </div>
  );
}

/** The support button on every panel page and its chat window (29.07). */
export function SupportChatButton() {
  const chat = useSupportChat();
  if (!chat.isAvailable) return null;
  return (
    <>
      <button
        type="button"
        onClick={chat.open}
        aria-label={TEXT.BUTTON_LABEL(chat.unreadCount)}
        className="fixed bottom-20 left-4 z-30 flex min-h-11 items-center gap-2 rounded-full bg-sidebar px-4 text-sm font-bold text-sidebar-text shadow-lg focus-visible:outline-2 focus-visible:outline-accent md:bottom-6"
      >
        {TEXT.BUTTON}
        {chat.unreadCount ? (
          <span className="rounded-full bg-accent px-2 text-xs text-ink">
            {chat.unreadCount}
          </span>
        ) : null}
      </button>
      <Modal title={TEXT.TITLE} isOpen={chat.isOpen} onClose={chat.close}>
        <div className="grid gap-3">
          <p className="text-xs text-muted">{TEXT.HINT}</p>
          <div className="flex flex-wrap gap-2">
            {chat.view === 'list' ? (
              <Button onClick={chat.showNew}>{TEXT.NEW}</Button>
            ) : (
              <Button variant="ghost" onClick={chat.showList}>
                {TEXT.BACK}
              </Button>
            )}
          </div>
          {chat.view === 'list' ? <ThreadList chat={chat} /> : null}
          {chat.view === 'new' ? (
            <SupportNewThread
              isBusy={chat.isOpening}
              error={chat.openError}
              onSend={chat.openThread}
            />
          ) : null}
          {chat.view === 'thread' && chat.isLoadingThread ? (
            <LoadingRows />
          ) : null}
          {chat.view === 'thread' && chat.thread ? (
            <ThreadView chat={chat} thread={chat.thread} />
          ) : null}
        </div>
      </Modal>
    </>
  );
}
