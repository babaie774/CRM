import { useQueryClient } from '@tanstack/react-query';
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from 'react';

import { useProfileQuery } from '../auth/auth.api';

import {
  discardOutboxItem,
  retryOutboxItem,
  syncOutbox,
  type OutboxOwner,
} from './offline-sync';
import {
  emptyOutboxSnapshot,
  loadOutbox,
  outboxSnapshot,
  subscribeOutbox,
  type OutboxItem,
} from './outbox-store';

export type { OutboxItem, OutboxKind, OutboxStatus } from './outbox-store';
export { isQueuedChange, type QueuedChange } from './offline-sync';
export { registerOfflineWorker } from './offline-worker';

const SYNC_EVERY_MS = 30_000;

/** The business and user whose outbox this session may read and send. */
export const useOutboxOwner = (): OutboxOwner | null => {
  const profile = useProfileQuery().data;
  const tenantId = profile?.tenantId ?? '';
  const userId = profile?.userId ?? '';
  return useMemo(
    () => (tenantId && userId ? { tenantId, userId } : null),
    [tenantId, userId]
  );
};

const subscribeOnline = (listener: () => void) => {
  window.addEventListener('online', listener);
  window.addEventListener('offline', listener);
  return () => {
    window.removeEventListener('online', listener);
    window.removeEventListener('offline', listener);
  };
};

/** The current user's changes waiting to be sent, and the sync controls (15.14). */
export function useOutbox() {
  const owner = useOutboxOwner();
  const client = useQueryClient();
  const all = useSyncExternalStore(
    subscribeOutbox,
    outboxSnapshot,
    emptyOutboxSnapshot
  );
  const isOnline = useSyncExternalStore(
    subscribeOnline,
    () => navigator.onLine,
    () => true
  );
  const [isSyncing, setIsSyncing] = useState(false);
  const items: OutboxItem[] = owner
    ? all.filter(
        item => item.tenantId === owner.tenantId && item.userId === owner.userId
      )
    : [];

  const sync = useCallback(async () => {
    if (!owner) return;
    setIsSyncing(true);
    try {
      if ((await syncOutbox(owner)) > 0)
        await client.invalidateQueries({
          predicate: query => query.queryKey[0] === 'tenant',
        });
    } finally {
      setIsSyncing(false);
    }
  }, [owner, client]);

  return {
    items,
    pendingCount: items.filter(item => item.status === 'pending').length,
    conflictCount: items.filter(item => item.status === 'conflict').length,
    isOnline,
    isSyncing,
    sync,
    retry: async (item: OutboxItem) => {
      await retryOutboxItem(item);
      await sync();
    },
    discard: discardOutboxItem,
  };
}

/** Mounted once in the panel: loads the outbox and sends it when online. */
export function useOutboxSync() {
  const outbox = useOutbox();
  const { sync, isOnline } = outbox;
  const ownerKey = useOutboxOwner()?.userId ?? '';
  useEffect(() => {
    void loadOutbox();
  }, []);
  useEffect(() => {
    if (!isOnline || !ownerKey) return undefined;
    void sync();
    const timer = window.setInterval(() => void sync(), SYNC_EVERY_MS);
    return () => window.clearInterval(timer);
  }, [isOnline, ownerKey, sync]);
  return outbox;
}
