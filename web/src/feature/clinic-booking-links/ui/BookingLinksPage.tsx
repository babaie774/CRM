'use client';

import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { ConfirmModal } from '@/shared/components/base/ConfirmModal';
import { CopyField } from '@/shared/components/base/CopyField';
import { PageHeader } from '@/shared/components/base/PageHeader';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { COMMON_TEXT } from '@/shared/constants/common-text';
import { formatDateTime, formatNumber } from '@/shared/utils/format';

import {
  KIND_LABELS,
  BOOKING_LINKS_TEXT as TEXT,
} from '../constants/booking-links-text';
import type { BookingLink } from '../hooks/types';
import { useBookingLinks } from '../hooks/useBookingLinks';

import { BookingLinkEditor } from './BookingLinkEditor';
import { BookingLinkEvents } from './BookingLinkEvents';

/** Paziresh24, Nobat and other booking sites (28.15). */
export function BookingLinksPage() {
  const page = useBookingLinks();
  const [editing, setEditing] = useState<BookingLink | 'new' | null>(null);
  const [deleting, setDeleting] = useState<BookingLink | null>(null);

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={TEXT.TITLE}
        actions={<Button onClick={() => setEditing('new')}>{TEXT.NEW}</Button>}
      />
      <p className="text-sm text-muted">{TEXT.HINT}</p>
      <p className="text-sm text-muted">{TEXT.PARTNER_HINT}</p>
      {page.isLoading ? <LoadingRows /> : null}
      {page.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
      {!page.isLoading && !page.hasError && page.links.length === 0 ? (
        <EmptyState text={TEXT.EMPTY} />
      ) : null}
      {editing ? (
        <BookingLinkEditor
          key={editing === 'new' ? 'new' : editing.id}
          link={editing === 'new' ? null : editing}
          page={page}
          onDone={() => setEditing(null)}
        />
      ) : null}
      {page.links.map(link => (
        <LinkCard
          key={link.id}
          link={link}
          origin={page.origin}
          onEdit={() => setEditing(link)}
          onDelete={() => setDeleting(link)}
        />
      ))}
      <ConfirmModal
        title={TEXT.DELETE}
        message={TEXT.DELETE_CONFIRM}
        confirmLabel={TEXT.DELETE}
        isOpen={Boolean(deleting)}
        isBusy={page.remove.isBusy}
        error={page.remove.error}
        onConfirm={() =>
          deleting && page.remove.run(deleting.id, () => setDeleting(null))
        }
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}

interface LinkCardProps {
  link: BookingLink;
  origin: string;
  onEdit: () => void;
  onDelete: () => void;
}

function LinkCard({ link, origin, onEdit, onDelete }: LinkCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const facts = [
    TEXT.BOOKING_COUNT(formatNumber(link.bookingCount)),
    link.lastReceivedAt
      ? TEXT.LAST_RECEIVED(formatDateTime(link.lastReceivedAt))
      : null,
    link.lastPulledAt
      ? TEXT.LAST_PULLED(formatDateTime(link.lastPulledAt))
      : null,
  ].filter(Boolean);
  return (
    <section
      aria-label={link.name}
      className="flex flex-col gap-2 rounded-lg border border-line bg-surface p-3"
    >
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="font-bold">{link.name}</h2>
        <Chip label={KIND_LABELS[link.kind]} />
        <Chip
          label={link.isActive ? TEXT.ACTIVE : TEXT.PAUSED}
          tone={link.isActive ? 'good' : 'neutral'}
        />
        <div className="ms-auto flex gap-2">
          <Button variant="secondary" onClick={onEdit}>
            {TEXT.EDIT}
          </Button>
          <Button variant="danger" onClick={onDelete}>
            {TEXT.DELETE}
          </Button>
        </div>
      </div>
      <CopyField
        label={TEXT.BOOKINGS_URL}
        value={`${origin}${link.bookingsPath}`}
      />
      <CopyField label={TEXT.SLOTS_URL} value={`${origin}${link.slotsPath}`} />
      <p className="text-sm text-muted">
        {facts.join(COMMON_TEXT.LIST_SEPARATOR)}
      </p>
      {link.lastError ? (
        <p className="text-sm text-danger">{TEXT.LAST_ERROR(link.lastError)}</p>
      ) : null}
      <details
        className="text-sm"
        onToggle={event => setIsOpen(event.currentTarget.open)}
      >
        <summary className="min-h-6 cursor-pointer font-bold text-info">
          {TEXT.SHOW_EVENTS}
        </summary>
        {isOpen ? <BookingLinkEvents linkId={link.id} /> : null}
      </details>
    </section>
  );
}
