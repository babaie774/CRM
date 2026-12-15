/**
 * Changes saved while offline, kept in IndexedDB until they are sent (15.14).
 * Each item belongs to the business and user that saved it and is sent only
 * in their session.
 */
export type OutboxKind = 'call' | 'note' | 'task' | 'payment';
export type OutboxStatus = 'pending' | 'conflict';

export interface OutboxItem {
  /** Also the Idempotency-Key, so a resend is saved once. */
  id: string;
  tenantId: string;
  userId: string;
  kind: OutboxKind;
  /** What the user saved, in their words, for the list. */
  label: string;
  method: 'POST' | 'PUT' | 'PATCH';
  path: string;
  body: unknown;
  createdAt: string;
  status: OutboxStatus;
  /** The server's answer when it refused the change. */
  error: string | null;
}

const DB_NAME = 'crm-offline';
const DB_VERSION = 1;
const STORE = 'outbox';

let items: OutboxItem[] = [];
let isLoaded = false;
const listeners = new Set<() => void>();

const isSupported = (): boolean =>
  typeof window !== 'undefined' && 'indexedDB' in window;

const openDb = (): Promise<IDBDatabase> =>
  new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () =>
      request.result.createObjectStore(STORE, { keyPath: 'id' });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error(DB_NAME));
  });

const run = async (
  mode: IDBTransactionMode,
  work: (store: IDBObjectStore) => IDBRequest
): Promise<unknown> => {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const request = work(db.transaction(STORE, mode).objectStore(STORE));
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error(STORE));
  }).finally(() => db.close());
};

const emit = () => {
  items = [...items];
  listeners.forEach(listener => listener());
};

export const loadOutbox = async (): Promise<void> => {
  if (isLoaded || !isSupported()) return;
  isLoaded = true;
  items = ((await run('readonly', store => store.getAll())) ??
    []) as OutboxItem[];
  emit();
};

export const putOutboxItem = async (item: OutboxItem): Promise<void> => {
  if (isSupported()) await run('readwrite', store => store.put(item));
  items = [...items.filter(entry => entry.id !== item.id), item];
  emit();
};

export const removeOutboxItem = async (id: string): Promise<void> => {
  if (isSupported()) await run('readwrite', store => store.delete(id));
  items = items.filter(entry => entry.id !== id);
  emit();
};

export const subscribeOutbox = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const outboxSnapshot = (): OutboxItem[] => items;

const EMPTY: OutboxItem[] = [];
export const emptyOutboxSnapshot = (): OutboxItem[] => EMPTY;
