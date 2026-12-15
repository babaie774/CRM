'use client';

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
  EVENT_LABELS,
  EVENT_TONES,
  BOOKING_LINKS_TEXT as TEXT,
} from '../constants/booking-links-text';
import { useBookingLinkEvents } from '../hooks/useBookingLinks';

const PAGE_LIMIT = 10;

/** Bookings and cancels a site sent, newest first (28.15). */
export function BookingLinkEvents({ linkId }: { linkId: string }) {
  const events = useBookingLinkEvents(linkId);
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
          heads={[
            TEXT.WHEN,
            TEXT.PATIENT,
            TEXT.STARTS_AT,
            TEXT.EXTERNAL_ID,
            TEXT.RESULT,
          ]}
          rows={items.map(event => ({
            key: event.id,
            cells: [
              formatDateTime(event.updatedAt),
              event.contactName ?? '—',
              event.startsAt ? formatDateTime(event.startsAt) : '—',
              <span key="id" dir="ltr" className="text-xs">
                {event.externalId}
              </span>,
              <div key="status" className="flex flex-col gap-1">
                <Chip
                  label={EVENT_LABELS[event.status]}
                  tone={EVENT_TONES[event.status]}
                />
                {event.error ? (
                  <span className="text-xs text-danger">{event.error}</span>
                ) : null}
              </div>,
            ],
          }))}
        />
      ) : null}
      {events.result ? (
        <Pagination
          page={events.page}
          limit={PAGE_LIMIT}
          total={events.result.total}
          onChange={events.setPage}
        />
      ) : null}
    </div>
  );
}
