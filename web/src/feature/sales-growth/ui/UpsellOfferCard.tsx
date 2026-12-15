'use client';

import Link from 'next/link';
import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { TextField } from '@/shared/components/base/Field';
import type { MutationState } from '@/shared/hooks/mutation-state';
import { formatDate } from '@/shared/utils/format';

import {
  UPSELL_PATHS,
  UPSELL_STATUS_LABELS,
  UPSELL_STATUS_TONES,
  UPSELL_TEXT as TEXT,
} from '../constants/upsell-text';
import type { UpsellOffer } from '../hooks/types';

const linkClass =
  'text-accent-strong underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-accent';

type CloseInput = {
  id: string;
  status: 'accepted' | 'declined';
  note?: string;
};

/** One offer with its reason and the buttons that close it. */
export function UpsellOfferCard({
  offer,
  close,
}: {
  offer: UpsellOffer;
  close: MutationState<CloseInput>;
}) {
  const [note, setNote] = useState('');
  const title = offer.offerProductName ?? TEXT.OFFER;
  return (
    <li className="flex flex-col gap-2 rounded-lg border border-line bg-surface p-3 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="font-bold">{title}</h2>
        <Chip
          label={UPSELL_STATUS_LABELS[offer.status]}
          tone={UPSELL_STATUS_TONES[offer.status]}
        />
      </div>
      <dl className="grid gap-x-4 gap-y-1 sm:grid-cols-2">
        <div>
          <dt className="inline text-muted">{TEXT.CUSTOMER}: </dt>
          <dd className="inline">
            <Link
              href={UPSELL_PATHS.contact(offer.contactId)}
              className={linkClass}
            >
              {offer.contactName ?? '—'}
            </Link>
          </dd>
        </div>
        <div>
          <dt className="inline text-muted">{TEXT.OWNER}: </dt>
          <dd className="inline">{offer.ownerName ?? '—'}</dd>
        </div>
        <div>
          <dt className="inline text-muted">{TEXT.DUE}: </dt>
          <dd className="inline">{formatDate(offer.dueAt)}</dd>
        </div>
        {offer.ruleName ? (
          <div>
            <dt className="inline text-muted">{TEXT.RULE}: </dt>
            <dd className="inline">{offer.ruleName}</dd>
          </div>
        ) : null}
        {offer.invoiceId ? (
          <div>
            <dt className="inline text-muted">{TEXT.FROM_INVOICE}: </dt>
            <dd className="inline">
              <Link
                href={UPSELL_PATHS.invoice(offer.invoiceId)}
                className={linkClass}
              >
                {formatDate(offer.createdAt)}
              </Link>
            </dd>
          </div>
        ) : null}
      </dl>
      {offer.pitch ? (
        <p>
          <span className="text-muted">{TEXT.PITCH}: </span>
          {offer.pitch}
        </p>
      ) : null}
      {offer.need ? (
        <p>
          <span className="text-muted">{TEXT.NEED}: </span>
          {offer.need}
        </p>
      ) : null}
      {offer.closeNote ? (
        <p>
          <span className="text-muted">{TEXT.CLOSE_NOTE_SHOWN} </span>
          {offer.closeNote}
        </p>
      ) : null}
      {offer.status === 'open' ? (
        <div className="flex flex-wrap items-end gap-2">
          <div className="min-w-48 flex-1">
            <TextField
              label={`${TEXT.CLOSE_NOTE} (${title})`}
              value={note}
              onChange={event => setNote(event.target.value)}
            />
          </div>
          <Button
            isBusy={close.isBusy}
            onClick={() =>
              close.run({
                id: offer.id,
                status: 'accepted',
                note: note.trim() || undefined,
              })
            }
          >
            {TEXT.ACCEPT}
          </Button>
          <Button
            variant="secondary"
            isBusy={close.isBusy}
            onClick={() =>
              close.run({
                id: offer.id,
                status: 'declined',
                note: note.trim() || undefined,
              })
            }
          >
            {TEXT.DECLINE}
          </Button>
        </div>
      ) : null}
    </li>
  );
}
