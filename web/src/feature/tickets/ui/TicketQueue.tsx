'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { TextField } from '@/shared/components/base/Field';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Pagination } from '@/shared/components/base/Pagination';
import { StatCard } from '@/shared/components/base/StatCard';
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
  TICKETS_TEXT,
  VIEW_TABS,
} from '../constants/tickets-text';
import { useTicketQueue } from '../hooks/useTicketQueue';

import { TicketForm } from './TicketForm';
import { COMMON_TEXT } from '@/shared/constants/common-text';

export function TicketQueue() {
  const queue = useTicketQueue();
  const router = useRouter();
  const [isCreating, setIsCreating] = useState(false);
  const items = queue.result?.items ?? [];
  const summary = queue.summary;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={TICKETS_TEXT.TITLE}
        actions={
          <Button onClick={() => setIsCreating(true)}>
            {TICKETS_TEXT.NEW}
          </Button>
        }
      />
      {summary ? (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
          <StatCard
            label={TICKETS_TEXT.ACTIVE_STAT}
            value={formatNumber(summary.activeCount)}
            note={TICKETS_TEXT.ACTIVE_NOTE}
          />
          <StatCard
            label={TICKETS_TEXT.UNASSIGNED_STAT}
            value={formatNumber(summary.unassignedCount)}
            note={TICKETS_TEXT.UNASSIGNED_NOTE}
          />
          <StatCard
            label={TICKETS_TEXT.BREACHED_STAT}
            value={formatNumber(summary.breachedCount)}
            note={TICKETS_TEXT.BREACHED_NOTE}
            isAlert={summary.breachedCount > 0}
          />
          <StatCard
            label={TICKETS_TEXT.ON_TIME_STAT}
            value={
              summary.onTimeRatePercent === null
                ? TICKETS_TEXT.NO_DATA
                : COMMON_TEXT.PERCENT(formatNumber(summary.onTimeRatePercent))
            }
            note={TICKETS_TEXT.ON_TIME_NOTE(
              formatNumber(summary.resolvedLastMonthCount)
            )}
          />
          <StatCard
            label={TICKETS_TEXT.SATISFACTION_STAT}
            value={
              summary.averageSatisfaction === null
                ? TICKETS_TEXT.NO_DATA
                : formatNumber(summary.averageSatisfaction)
            }
            note={TICKETS_TEXT.SATISFACTION_NOTE}
          />
        </div>
      ) : null}
      <section className="rounded-lg border border-line bg-surface">
        <div
          role="tablist"
          aria-label={TICKETS_TEXT.VIEWS_LABEL}
          className="flex gap-1 overflow-x-auto border-b border-line px-2"
        >
          {VIEW_TABS.map(tab => (
            <button
              key={tab.view}
              type="button"
              role="tab"
              aria-selected={queue.view === tab.view}
              onClick={() => queue.setView(tab.view)}
              className="min-h-11 border-b-2 border-transparent px-3 text-sm whitespace-nowrap text-muted focus-visible:outline-2 focus-visible:outline-accent aria-selected:border-sidebar aria-selected:font-bold aria-selected:text-ink"
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div role="tabpanel" className="flex flex-col gap-2 p-2">
          <TextField
            label={TICKETS_TEXT.SEARCH}
            type="search"
            defaultValue={queue.search}
            onChange={event => queue.setSearch(event.target.value)}
          />
          {queue.isLoading ? <LoadingRows /> : null}
          {queue.hasError ? <ErrorNote text={TICKETS_TEXT.LOAD_ERROR} /> : null}
          {queue.result && items.length === 0 ? (
            <EmptyState text={TICKETS_TEXT.EMPTY} />
          ) : null}
          <ul className="divide-y divide-line">
            {items.map(ticket => (
              <li key={ticket.id} className="px-2 py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Link
                    href={`/tickets/${ticket.id}`}
                    className="inline-flex min-h-6 items-center text-sm font-bold hover:underline"
                  >
                    {`#${formatNumber(ticket.number)} · ${ticket.subject}`}
                  </Link>
                  <span className="flex flex-wrap gap-1">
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
                  </span>
                </div>
                <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
                  <span>{ticket.contactName ?? TICKETS_TEXT.NO_DATA}</span>
                  <span>{ticket.categoryName ?? TICKETS_TEXT.NO_CATEGORY}</span>
                  <span>{ticket.assigneeName ?? TICKETS_TEXT.UNASSIGNED}</span>
                  <span
                    className={ticket.isBreached ? 'font-bold text-danger' : ''}
                  >
                    {`${TICKETS_TEXT.DUE_PREFIX}: ${formatDateTime(ticket.resolveDueAt)}`}
                  </span>
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      {queue.result ? (
        <Pagination
          page={queue.page}
          limit={queue.result.limit}
          total={queue.result.total}
          onChange={queue.setPage}
        />
      ) : null}
      <Modal
        title={TICKETS_TEXT.NEW}
        isOpen={isCreating}
        onClose={() => setIsCreating(false)}
      >
        <TicketForm
          categoryOptions={queue.categoryOptions}
          contacts={queue.contacts}
          isSaving={queue.isCreating}
          error={queue.createError}
          onSubmit={input =>
            queue.createTicket(input, id => router.push(`/tickets/${id}`))
          }
        />
      </Modal>
    </div>
  );
}
