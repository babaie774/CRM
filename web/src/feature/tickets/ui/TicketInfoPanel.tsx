'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';

import type { TicketStatus } from '../hooks/types';
import type { TicketDetailState } from '../hooks/useTicketDetail';
import { Chip } from '@/shared/components/base/Chip';
import { SelectField } from '@/shared/components/base/Field';
import { Panel } from '@/shared/components/base/Panel';
import { formatDateTime, formatNumber } from '@/shared/utils/format';

import {
  PRIORITY_LABELS,
  PRIORITY_TONES,
  STATUS_LABELS,
  STATUS_TONES,
  TICKET_DETAIL_TEXT,
  TICKETS_TEXT,
} from '../constants/tickets-text';

function InfoRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex justify-between gap-3 py-1 text-sm">
      <dt className="text-muted">{label}</dt>
      <dd className="text-left">{value}</dd>
    </div>
  );
}

type Ticket = NonNullable<TicketDetailState['ticket']>;

/** Status, people and SLA clocks of one ticket, with the next status picker. */
export function TicketInfoPanel({
  ticket,
  detail,
}: {
  ticket: Ticket;
  detail: TicketDetailState;
}) {
  return (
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
  );
}
