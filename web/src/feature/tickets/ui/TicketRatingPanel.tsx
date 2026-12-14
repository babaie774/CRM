'use client';

import { useState, type FormEvent } from 'react';

import type { TicketDetailState } from '../hooks/useTicketDetail';
import { Button } from '@/shared/components/base/Button';
import { SelectField, TextField } from '@/shared/components/base/Field';
import { Panel } from '@/shared/components/base/Panel';
import { formatNumber } from '@/shared/utils/format';

import { TICKET_DETAIL_TEXT } from '../constants/tickets-text';

const SCORE_OPTIONS = [5, 4, 3, 2, 1].map(score => ({
  value: String(score),
  label: formatNumber(score),
}));
const LOW_SCORE = 3;

type Ticket = NonNullable<TicketDetailState['ticket']>;

/** Customer satisfaction after the ticket is resolved (20.07, 20.08). */
export function TicketRatingPanel({
  ticket,
  detail,
}: {
  ticket: Ticket;
  detail: TicketDetailState;
}) {
  const [score, setScore] = useState('5');
  const [comment, setComment] = useState('');
  const [reason, setReason] = useState('');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    detail.rate({ score: Number(score), comment, reason }, () => undefined);
  };

  return (
    <Panel title={TICKET_DETAIL_TEXT.RATING}>
      {ticket.satisfactionScore !== null ? (
        <p className="mb-3 text-sm">
          {TICKET_DETAIL_TEXT.SCORE_LINE(
            formatNumber(ticket.satisfactionScore)
          )}
          {ticket.satisfactionComment ? ` · ${ticket.satisfactionComment}` : ''}
        </p>
      ) : null}
      <form onSubmit={submit} className="flex flex-col gap-3">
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
        {Number(score) <= LOW_SCORE ? (
          <TextField
            label={TICKET_DETAIL_TEXT.REASON}
            value={reason}
            onChange={event => setReason(event.target.value)}
          />
        ) : null}
        <div className="flex justify-end">
          <Button type="submit" variant="secondary" isBusy={detail.isBusy}>
            {TICKET_DETAIL_TEXT.SAVE_RATING}
          </Button>
        </div>
      </form>
    </Panel>
  );
}
