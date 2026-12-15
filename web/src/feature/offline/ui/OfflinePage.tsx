'use client';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { formatDateTime } from '@/shared/utils/format';

import {
  OFFLINE_TEXT as TEXT,
  kindLabels,
  statusLabels,
} from '../constants/offline-text';
import type { OutboxItem } from '../hooks/types';
import { useOfflinePage } from '../hooks/useOfflinePage';

interface RowProps {
  item: OutboxItem;
  onRetry: (item: OutboxItem) => void;
  onDiscard: (item: OutboxItem) => void;
  isBusy: boolean;
}

function OutboxRow({ item, onRetry, onDiscard, isBusy }: RowProps) {
  const isConflict = item.status === 'conflict';
  return (
    <li className="flex flex-col gap-2 rounded-lg border border-line bg-surface p-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-bold">{kindLabels()[item.kind]}</span>
        <Chip
          label={statusLabels()[item.status]}
          tone={isConflict ? 'bad' : 'warn'}
        />
        <span className="text-sm text-muted">
          {TEXT.SAVED_AT}: {formatDateTime(item.createdAt)}
        </span>
      </div>
      {item.label ? (
        <p dir="auto" className="text-sm break-words">
          {item.label}
        </p>
      ) : null}
      {item.error ? (
        <p dir="auto" className="text-sm break-words text-danger">
          {item.error}
        </p>
      ) : null}
      <div className="flex flex-wrap gap-2">
        {isConflict ? (
          <Button
            variant="secondary"
            isBusy={isBusy}
            onClick={() => onRetry(item)}
          >
            {TEXT.RETRY}
          </Button>
        ) : null}
        <Button variant="ghost" onClick={() => onDiscard(item)}>
          {TEXT.DISCARD}
        </Button>
      </div>
    </li>
  );
}

/** The changes saved on this device while offline, and the ones that failed (15.14). */
export function OfflinePage() {
  const page = useOfflinePage();
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={TEXT.TITLE} />
      <p className="text-sm text-muted">{TEXT.HINT}</p>
      <div className="flex flex-wrap items-center gap-3">
        <Chip
          label={`${TEXT.CONNECTION}: ${page.isOnline ? TEXT.ONLINE : TEXT.OFFLINE_SHORT}`}
          tone={page.isOnline ? 'good' : 'bad'}
        />
        <Button
          variant="secondary"
          disabled={!page.isOnline || page.pendingCount === 0}
          isBusy={page.isSyncing}
          onClick={() => void page.sync()}
        >
          {page.isSyncing ? TEXT.SYNCING : TEXT.SYNC_NOW}
        </Button>
      </div>
      {page.items.length === 0 ? (
        <p className="text-sm text-muted">{TEXT.EMPTY}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {page.items.map(item => (
            <OutboxRow
              key={item.id}
              item={item}
              isBusy={page.isSyncing}
              onRetry={next => void page.retry(next)}
              onDiscard={next => void page.discard(next.id)}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
