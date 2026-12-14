'use client';

import Link from 'next/link';

import { Chip } from '@/shared/components/base/Chip';
import { DataTable } from '@/shared/components/base/DataTable';
import { Pagination } from '@/shared/components/base/Pagination';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatDateTime } from '@/shared/utils/format';

import {
  EVENT_STATUS_LABELS,
  EVENT_STATUS_TONES,
  LEAD_SOURCES_TEXT as TEXT,
} from '../constants/lead-sources-text';
import { useLeadSourceEvents } from '../hooks/useLeadSources';

const linkClass =
  'inline-flex min-h-6 items-center text-info underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-accent';

/** What came in through one source, newest first (02.13). */
export function SourceEvents({ sourceId }: { sourceId: string }) {
  const events = useLeadSourceEvents(sourceId);
  const items = events.result?.items ?? [];
  return (
    <div className="relative flex flex-col gap-2">
      {events.isLoading ? <LoadingRows /> : null}
      {events.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
      {events.result && items.length === 0 ? (
        <EmptyState text={TEXT.NO_EVENTS} />
      ) : null}
      {items.length > 0 ? (
        <DataTable
          caption={TEXT.EVENTS}
          heads={[TEXT.WHEN, TEXT.CONTACT, TEXT.EXTERNAL_ID, TEXT.RESULT]}
          rows={items.map(event => ({
            key: event.id,
            cells: [
              formatDateTime(event.createdAt),
              event.leadId ? (
                <Link
                  key="lead"
                  href={`/leads/${event.leadId}`}
                  className={linkClass}
                >
                  {event.contactName ?? TEXT.OPEN_LEAD}
                </Link>
              ) : (
                (event.contactName ?? '—')
              ),
              <span key="id" dir="ltr" className="text-xs">
                {event.externalId}
              </span>,
              <div key="status" className="flex flex-col gap-1">
                <Chip
                  label={EVENT_STATUS_LABELS[event.status]}
                  tone={EVENT_STATUS_TONES[event.status]}
                />
                {event.error ? (
                  <span className="text-xs text-danger">{event.error}</span>
                ) : null}
              </div>,
            ],
          }))}
        />
      ) : null}
      {events.result && events.result.total > events.result.limit ? (
        <Pagination
          page={events.page}
          limit={events.result.limit}
          total={events.result.total}
          onChange={events.setPage}
        />
      ) : null}
    </div>
  );
}
