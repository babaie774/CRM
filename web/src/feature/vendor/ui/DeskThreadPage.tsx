'use client';

import Link from 'next/link';

import { Button } from '@/shared/components/base/Button';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Panel } from '@/shared/components/base/Panel';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';
import { ChatMessages } from '@/shared/components/chat/ChatMessages';
import { ChatReplyForm } from '@/shared/components/chat/ChatReplyForm';

import {
  DESK_BODY_MAX,
  DESK_PATHS,
  DESK_TEXT as TEXT,
  THREAD_STATUS_LABELS,
} from '../constants/desk-text';
import { useDeskThread } from '../hooks/useSupportDesk';

import { ErrorLine, linkClass } from './vendor-ui';

/** One conversation: the page and version the user wrote from, and the answer box. */
export function DeskThreadPage({ id }: { id: string }) {
  const page = useDeskThread(id);
  const thread = page.thread;
  return (
    <div className="flex flex-col gap-4">
      <Link href={DESK_PATHS.desk} className={linkClass}>
        {TEXT.BACK}
      </Link>
      {page.isLoading ? <LoadingRows /> : null}
      {page.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
      {thread ? (
        <>
          <PageHeader
            title={thread.subject}
            actions={
              thread.status === 'closed' ? null : (
                <Button
                  variant="ghost"
                  isBusy={page.isClosing}
                  onClick={page.close}
                >
                  {TEXT.CLOSE}
                </Button>
              )
            }
          />
          <p className="text-sm text-muted">
            {thread.tenantName} · {thread.userName} ·{' '}
            {THREAD_STATUS_LABELS[thread.status]}
          </p>
          <ErrorLine text={page.closeError} />
          <Panel title={TEXT.DESK}>
            <ChatMessages
              items={thread.messages.map(message => ({
                id: message.id,
                isMine: message.side === 'vendor',
                author:
                  message.side === 'vendor'
                    ? TEXT.SUPPORT
                    : (thread.userName ?? TEXT.USER),
                body: message.body,
                note: message.pagePath
                  ? TEXT.PAGE_NOTE(message.pagePath, message.appVersion ?? '')
                  : null,
                createdAt: message.createdAt,
              }))}
            />
          </Panel>
          {thread.status === 'closed' ? (
            <p className="text-sm text-muted">{TEXT.CLOSED}</p>
          ) : (
            <ChatReplyForm
              label={TEXT.REPLY}
              submitLabel={TEXT.SEND}
              maxLength={DESK_BODY_MAX}
              isBusy={page.isReplying}
              error={page.replyError}
              onSend={page.reply}
            />
          )}
        </>
      ) : null}
    </div>
  );
}
