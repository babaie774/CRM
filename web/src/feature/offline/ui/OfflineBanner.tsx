'use client';

import Link from 'next/link';

import { Button } from '@/shared/components/base/Button';

import { OFFLINE_PATH, OFFLINE_TEXT as TEXT } from '../constants/offline-text';
import { useOfflineSync } from '../hooks/useOfflinePage';

const linkClass =
  'underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-accent';

/** Says when the connection is down or saved changes still wait to be sent (15.14). */
export function OfflineBanner() {
  const outbox = useOfflineSync();
  const isQuiet =
    outbox.isOnline && outbox.pendingCount === 0 && outbox.conflictCount === 0;
  if (isQuiet) return null;

  return (
    <section
      aria-label={TEXT.TITLE}
      aria-live="polite"
      className="flex flex-wrap items-center gap-3 border-b border-line bg-warn-soft px-4 py-2 text-sm font-bold text-warn md:px-6"
    >
      {outbox.isOnline ? null : <span>{TEXT.OFFLINE}</span>}
      {outbox.pendingCount > 0 ? (
        <span>{TEXT.PENDING(outbox.pendingCount)}</span>
      ) : null}
      {outbox.conflictCount > 0 ? (
        <span className="text-danger">
          {TEXT.CONFLICTS(outbox.conflictCount)}
        </span>
      ) : null}
      {outbox.isOnline && outbox.pendingCount > 0 ? (
        <Button
          variant="secondary"
          isBusy={outbox.isSyncing}
          onClick={() => void outbox.sync()}
        >
          {outbox.isSyncing ? TEXT.SYNCING : TEXT.SYNC_NOW}
        </Button>
      ) : null}
      {outbox.items.length > 0 ? (
        <Link href={OFFLINE_PATH} className={linkClass}>
          {TEXT.VIEW}
        </Link>
      ) : null}
    </section>
  );
}
