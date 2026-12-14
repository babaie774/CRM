'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { CheckboxField, TextAreaField } from '@/shared/components/base/Field';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';
import { formatDateTime } from '@/shared/utils/format';

import {
  INBOX_PATHS,
  INBOX_TEXT as TEXT,
  KIND_LABELS,
  STATUS_LABELS,
} from '../constants/inbox-text';
import { useConversation } from '../hooks/useInbox';

import { ConversationTimeline } from './ConversationTimeline';
import { visitorLabel } from './ConversationList';
import { linkClass } from './inbox-ui';
import { LinkContactModal, TransferModal } from './ConversationModals';

/** One conversation: who it is, its messages and the reply box. */
export function ConversationPane({
  id,
  onBack,
}: {
  id: string;
  onBack: () => void;
}) {
  const conversation = useConversation(id);
  const [modal, setModal] = useState<'transfer' | 'link' | null>(null);
  const detail = conversation.detail;

  if (conversation.isLoading) return <LoadingRows />;
  if (conversation.hasError || !detail) {
    return <ErrorNote text={TEXT.LOAD_ERROR} />;
  }

  const isMine = detail.ownerUserId === conversation.myId;
  const canClaim =
    detail.status !== 'closed' &&
    !isMine &&
    (!detail.ownerUserId || detail.canReply);
  const act = (action: 'claim' | 'close' | 'reopen') =>
    conversation.action.run({ id, action });

  return (
    <section
      aria-label={visitorLabel(detail)}
      className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-3"
    >
      <button
        type="button"
        onClick={onBack}
        className={`${linkClass} lg:hidden`}
      >
        {TEXT.BACK}
      </button>
      <header className="flex flex-col gap-1">
        <h2 className="text-lg font-bold">{visitorLabel(detail)}</h2>
        <p className="flex flex-wrap gap-x-3 text-sm text-muted">
          <span>
            {KIND_LABELS[detail.channelKind]} · {detail.channelName}
          </span>
          <span>{STATUS_LABELS[detail.status]}</span>
          <span>
            {TEXT.OWNER}: {detail.ownerName ?? TEXT.NO_OWNER}
          </span>
          {detail.visitorPhone ? (
            <span dir="ltr">{detail.visitorPhone}</span>
          ) : null}
        </p>
        <p className="flex flex-wrap gap-x-3 text-sm">
          {detail.contactId ? (
            <Link
              href={INBOX_PATHS.contact(detail.contactId)}
              className={linkClass}
            >
              {TEXT.CONTACT}: {detail.contactName ?? ''}
            </Link>
          ) : null}
          {detail.leadId ? (
            <Link href={INBOX_PATHS.lead(detail.leadId)} className={linkClass}>
              {TEXT.OPEN_LEAD}
            </Link>
          ) : null}
        </p>
      </header>
      <div className="flex flex-wrap gap-2">
        {canClaim ? (
          <Button
            variant="secondary"
            isBusy={conversation.action.isBusy}
            onClick={() => act('claim')}
          >
            {TEXT.CLAIM}
          </Button>
        ) : null}
        {detail.canReply ? (
          <>
            <Button variant="secondary" onClick={() => setModal('transfer')}>
              {TEXT.TRANSFER}
            </Button>
            {!detail.contactId ? (
              <Button variant="secondary" onClick={() => setModal('link')}>
                {TEXT.LINK}
              </Button>
            ) : null}
            {detail.status === 'closed' ? (
              <Button variant="secondary" onClick={() => act('reopen')}>
                {TEXT.REOPEN}
              </Button>
            ) : (
              <Button variant="secondary" onClick={() => act('close')}>
                {TEXT.CLOSE}
              </Button>
            )}
          </>
        ) : null}
      </div>
      {conversation.action.error ? (
        <p role="alert" className="text-sm text-danger">
          {conversation.action.error}
        </p>
      ) : null}
      <ConversationTimeline detail={detail} />
      <Composer
        id={id}
        isClosed={detail.status === 'closed'}
        canReply={detail.canReply || !detail.ownerUserId}
        send={conversation.send}
      />
      <TransferModal
        isOpen={modal === 'transfer'}
        onClose={() => setModal(null)}
        id={id}
        action={conversation.action}
      />
      <LinkContactModal
        isOpen={modal === 'link'}
        onClose={() => setModal(null)}
        id={id}
        action={conversation.action}
      />
      <p className="sr-only" aria-live="polite">
        {formatDateTime(detail.lastMessageAt)}
      </p>
    </section>
  );
}

function Composer({
  id,
  isClosed,
  canReply,
  send,
}: {
  id: string;
  isClosed: boolean;
  canReply: boolean;
  send: ReturnType<typeof useConversation>['send'];
}) {
  const [body, setBody] = useState('');
  const [isNoteChosen, setNoteChosen] = useState(false);
  const isNote = isNoteChosen || isClosed || !canReply;

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!body.trim()) return;
    send.run({ id, body, isNote }, () => setBody(''));
  };

  return (
    <form
      onSubmit={submit}
      className="flex flex-col gap-2 border-t border-line pt-3"
    >
      {isClosed ? (
        <p className="text-sm text-muted">{TEXT.CLOSED_NOTE}</p>
      ) : null}
      {!isClosed && !canReply ? (
        <p className="text-sm text-muted">{TEXT.READ_ONLY_NOTE}</p>
      ) : null}
      {!isClosed && canReply ? (
        <CheckboxField
          label={TEXT.NOTE}
          checked={isNoteChosen}
          onChange={setNoteChosen}
        />
      ) : null}
      <TextAreaField
        label={isNote ? TEXT.NOTE : TEXT.MESSAGE}
        hint={isNote ? TEXT.NOTE_HINT : undefined}
        rows={3}
        value={body}
        onChange={event => setBody(event.target.value)}
      />
      {send.error ? (
        <p role="alert" className="text-sm text-danger">
          {send.error}
        </p>
      ) : null}
      <div>
        <Button type="submit" isBusy={send.isBusy} disabled={!body.trim()}>
          {TEXT.SEND}
        </Button>
      </div>
    </form>
  );
}
