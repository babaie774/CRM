'use client';

import { useState, type FormEvent } from 'react';

import type { TicketDetailState } from '../hooks/useTicketDetail';
import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { TextField } from '@/shared/components/base/Field';
import { Panel } from '@/shared/components/base/Panel';
import { EmptyState } from '@/shared/components/base/StateViews';
import { formatDateTime } from '@/shared/utils/format';

import { TICKET_DETAIL_TEXT, TICKETS_TEXT } from '../constants/tickets-text';

type Ticket = NonNullable<TicketDetailState['ticket']>;

/** The message thread of a ticket and the reply box (20.06). */
export function TicketConversation({
  ticket,
  detail,
}: {
  ticket: Ticket;
  detail: TicketDetailState;
}) {
  const [reply, setReply] = useState('');
  const [isInternal, setIsInternal] = useState(false);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (reply.trim())
      detail.addMessage(reply, isInternal, () => {
        setReply('');
        setIsInternal(false);
      });
  };

  return (
    <Panel title={TICKET_DETAIL_TEXT.MESSAGES}>
      {ticket.description ? (
        <p className="mb-3 rounded-md bg-page p-3 text-sm">
          {ticket.description}
        </p>
      ) : null}
      {ticket.messages.length === 0 ? (
        <EmptyState text={TICKET_DETAIL_TEXT.NO_MESSAGES} />
      ) : null}
      <ol className="flex flex-col gap-3">
        {ticket.messages.map(message => (
          <li
            key={message.id}
            className={`rounded-md border p-3 text-sm ${message.isInternal ? 'border-warn-soft bg-warn-soft' : 'border-line'}`}
          >
            <p className="mb-1 flex flex-wrap items-center gap-2 text-xs text-muted">
              <span className="font-bold text-ink">
                {message.authorName ?? TICKETS_TEXT.CONTACT}
              </span>
              <span>{formatDateTime(message.createdAt)}</span>
              {message.isInternal ? (
                <Chip label={TICKET_DETAIL_TEXT.INTERNAL_BADGE} tone="warn" />
              ) : null}
            </p>
            <p className="whitespace-pre-line">{message.body}</p>
          </li>
        ))}
      </ol>
      {!detail.isClosed ? (
        <form onSubmit={submit} className="mt-4 flex flex-col gap-3">
          <TextField
            label={TICKET_DETAIL_TEXT.REPLY}
            value={reply}
            onChange={event => setReply(event.target.value)}
            required
          />
          <label className="flex min-h-9 items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={isInternal}
              onChange={event => setIsInternal(event.target.checked)}
              className="size-6 accent-sidebar"
            />
            {TICKET_DETAIL_TEXT.INTERNAL}
          </label>
          <div className="flex justify-end">
            <Button type="submit" isBusy={detail.isBusy}>
              {TICKET_DETAIL_TEXT.SEND}
            </Button>
          </div>
        </form>
      ) : null}
    </Panel>
  );
}
