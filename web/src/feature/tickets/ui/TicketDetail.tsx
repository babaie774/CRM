'use client';

import Link from 'next/link';
import { useState, type FormEvent, type ReactNode } from 'react';

import type { TicketStatus } from '../hooks/types';
import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { SelectField, TextField } from '@/shared/components/base/Field';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Panel } from '@/shared/components/base/Panel';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatDateTime, formatNumber } from '@/shared/utils/format';

import {
  PRIORITY_LABELS,
  PRIORITY_TONES,
  STATUS_LABELS,
  STATUS_TONES,
  TICKET_DETAIL_TEXT,
  TICKETS_TEXT,
} from '../constants/tickets-text';
import { useTicketDetail } from '../hooks/useTicketDetail';

const SCORE_OPTIONS = [5, 4, 3, 2, 1].map(score => ({
  value: String(score),
  label: formatNumber(score),
}));

function InfoRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex justify-between gap-3 py-1 text-sm">
      <dt className="text-muted">{label}</dt>
      <dd className="text-left">{value}</dd>
    </div>
  );
}

export function TicketDetail({
  id,
  aside,
}: {
  id: string;
  /** Record panels composed by the route (custom fields, files). */
  aside?: ReactNode;
}) {
  const detail = useTicketDetail(id);
  const [reply, setReply] = useState('');
  const [isInternal, setIsInternal] = useState(false);
  const [isEscalating, setIsEscalating] = useState(false);
  const [escalateNote, setEscalateNote] = useState('');
  const [score, setScore] = useState('5');
  const [comment, setComment] = useState('');
  const [reason, setReason] = useState('');
  const ticket = detail.ticket;

  if (detail.isLoading) return <LoadingRows />;
  if (detail.hasError || !ticket)
    return <ErrorNote text={TICKET_DETAIL_TEXT.LOAD_ERROR} />;

  const submitReply = (event: FormEvent) => {
    event.preventDefault();
    if (reply.trim())
      detail.addMessage(reply, isInternal, () => {
        setReply('');
        setIsInternal(false);
      });
  };

  const submitEscalate = (event: FormEvent) => {
    event.preventDefault();
    detail.escalate(escalateNote, () => {
      setIsEscalating(false);
      setEscalateNote('');
    });
  };

  const submitRating = (event: FormEvent) => {
    event.preventDefault();
    detail.rate({ score: Number(score), comment, reason }, () => undefined);
  };

  return (
    <div className="flex flex-col gap-4">
      <Link
        href="/tickets"
        className="inline-flex min-h-6 w-fit items-center text-sm text-muted hover:underline"
      >
        {TICKET_DETAIL_TEXT.BACK}
      </Link>
      <PageHeader
        title={`#${formatNumber(ticket.number)} · ${ticket.subject}`}
        actions={
          <>
            {detail.canTake ? (
              <Button isBusy={detail.isBusy} onClick={detail.take}>
                {TICKET_DETAIL_TEXT.TAKE}
              </Button>
            ) : null}
            {detail.canRelease ? (
              <Button variant="secondary" onClick={detail.release}>
                {TICKET_DETAIL_TEXT.RELEASE}
              </Button>
            ) : null}
            {!detail.isClosed ? (
              <Button variant="secondary" onClick={() => setIsEscalating(true)}>
                {TICKET_DETAIL_TEXT.ESCALATE}
              </Button>
            ) : null}
          </>
        }
      />
      {detail.actionError ? <ErrorNote text={detail.actionError} /> : null}
      {detail.isClosed ? (
        <p className="rounded-md bg-page px-3 py-2 text-sm text-muted">
          {TICKET_DETAIL_TEXT.CLOSED_NOTE}
        </p>
      ) : null}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <div className="flex flex-col gap-4">
          <Panel title={TICKET_DETAIL_TEXT.INFO}>
            <div className="mb-3 flex flex-wrap gap-1">
              {ticket.isBreached ? (
                <Chip label={TICKETS_TEXT.BREACHED} tone="bad" />
              ) : null}
              <Chip
                label={STATUS_LABELS[ticket.status]}
                tone={STATUS_TONES[ticket.status]}
              />
              <Chip
                label={PRIORITY_LABELS[ticket.priority]}
                tone={PRIORITY_TONES[ticket.priority]}
              />
            </div>
            <dl>
              <InfoRow
                label={TICKETS_TEXT.CONTACT}
                value={
                  ticket.contactId ? (
                    <Link
                      href={`/contacts/${ticket.contactId}`}
                      className="inline-flex min-h-6 items-center hover:underline"
                    >
                      {ticket.contactName}
                    </Link>
                  ) : (
                    TICKETS_TEXT.NO_DATA
                  )
                }
              />
              <InfoRow
                label={TICKETS_TEXT.CATEGORY}
                value={ticket.categoryName ?? TICKETS_TEXT.NO_CATEGORY}
              />
              <InfoRow
                label={TICKET_DETAIL_TEXT.ASSIGNEE}
                value={ticket.assigneeName ?? TICKETS_TEXT.UNASSIGNED}
              />
              <InfoRow
                label={TICKET_DETAIL_TEXT.FIRST_RESPONSE_DUE}
                value={formatDateTime(ticket.firstResponseDueAt)}
              />
              <InfoRow
                label={TICKET_DETAIL_TEXT.RESPONDED}
                value={
                  ticket.firstRespondedAt
                    ? formatDateTime(ticket.firstRespondedAt)
                    : TICKET_DETAIL_TEXT.NOT_YET
                }
              />
              <InfoRow
                label={TICKET_DETAIL_TEXT.RESOLVE_DUE}
                value={formatDateTime(ticket.resolveDueAt)}
              />
              <InfoRow
                label={TICKET_DETAIL_TEXT.ESCALATION}
                value={formatNumber(ticket.escalationLevel)}
              />
            </dl>
            {detail.nextStatuses.length ? (
              <div className="mt-3">
                <SelectField
                  label={TICKET_DETAIL_TEXT.MOVE_TO}
                  placeholder={STATUS_LABELS[ticket.status]}
                  options={detail.nextStatuses.map(status => ({
                    value: status,
                    label: STATUS_LABELS[status],
                  }))}
                  value=""
                  disabled={detail.isBusy}
                  onChange={event =>
                    detail.changeStatus(event.target.value as TicketStatus)
                  }
                />
              </div>
            ) : null}
          </Panel>
          {detail.canRate ? (
            <Panel title={TICKET_DETAIL_TEXT.RATING}>
              {ticket.satisfactionScore !== null ? (
                <p className="mb-3 text-sm">
                  {TICKET_DETAIL_TEXT.SCORE_LINE(
                    formatNumber(ticket.satisfactionScore)
                  )}
                  {ticket.satisfactionComment
                    ? ` · ${ticket.satisfactionComment}`
                    : ''}
                </p>
              ) : null}
              <form onSubmit={submitRating} className="flex flex-col gap-3">
                <SelectField
                  label={TICKET_DETAIL_TEXT.SCORE}
                  options={SCORE_OPTIONS}
                  value={score}
                  onChange={event => setScore(event.target.value)}
                />
                <TextField
                  label={TICKET_DETAIL_TEXT.COMMENT}
                  value={comment}
                  onChange={event => setComment(event.target.value)}
                />
                {Number(score) <= 3 ? (
                  <TextField
                    label={TICKET_DETAIL_TEXT.REASON}
                    value={reason}
                    onChange={event => setReason(event.target.value)}
                  />
                ) : null}
                <div className="flex justify-end">
                  <Button
                    type="submit"
                    variant="secondary"
                    isBusy={detail.isBusy}
                  >
                    {TICKET_DETAIL_TEXT.SAVE_RATING}
                  </Button>
                </div>
              </form>
            </Panel>
          ) : null}
        </div>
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
                    <Chip
                      label={TICKET_DETAIL_TEXT.INTERNAL_BADGE}
                      tone="warn"
                    />
                  ) : null}
                </p>
                <p className="whitespace-pre-line">{message.body}</p>
              </li>
            ))}
          </ol>
          {!detail.isClosed ? (
            <form onSubmit={submitReply} className="mt-4 flex flex-col gap-3">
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
      </div>
      {aside ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">{aside}</div>
      ) : null}
      <Modal
        title={TICKET_DETAIL_TEXT.ESCALATE}
        isOpen={isEscalating}
        onClose={() => setIsEscalating(false)}
      >
        <form onSubmit={submitEscalate} className="flex flex-col gap-3">
          <TextField
            label={TICKET_DETAIL_TEXT.ESCALATE_NOTE}
            value={escalateNote}
            onChange={event => setEscalateNote(event.target.value)}
          />
          <div className="flex justify-end">
            <Button type="submit" isBusy={detail.isBusy}>
              {TICKET_DETAIL_TEXT.ESCALATE}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
