import { ApiError } from '../http/api-error';
import { apiSendKeyed } from '../http/request';

import {
  loadOutbox,
  outboxSnapshot,
  putOutboxItem,
  removeOutboxItem,
  type OutboxItem,
  type OutboxKind,
} from './outbox-store';

export interface OutboxOwner {
  tenantId: string;
  userId: string;
}

export interface OfflineChange {
  kind: OutboxKind;
  label: string;
  method: 'POST' | 'PUT' | 'PATCH';
  path: string;
  body: unknown;
}

/** The answer when a change was kept for later instead of sent. */
export interface QueuedChange {
  isQueued: true;
  id: string;
}

const UNAUTHORIZED = 401;
const SERVER_ERROR = 500;

/** No answer at all, or a server/gateway error: try again later. */
export const isRetryable = (error: unknown): boolean =>
  error instanceof ApiError &&
  (error.status === 0 || error.status >= SERVER_ERROR);

export type SendOutcome = 'sent' | 'retry' | 'signed-out' | 'conflict';

export const classifyError = (error: unknown): SendOutcome => {
  if (isRetryable(error)) return 'retry';
  if (error instanceof ApiError && error.status === UNAUTHORIZED)
    return 'signed-out';
  return 'conflict';
};

const newKey = (): string => crypto.randomUUID();

/**
 * Sends a change now; when there is no connection it is kept in the outbox
 * and sent later with the same key (15.14).
 */
export async function sendOrQueue<T>(
  owner: OutboxOwner | null,
  change: OfflineChange
): Promise<T | QueuedChange> {
  const id = newKey();
  try {
    return await apiSendKeyed<T>(change.method, change.path, change.body, id);
  } catch (error) {
    if (!owner || !isRetryable(error)) throw error;
    await putOutboxItem({
      ...change,
      id,
      tenantId: owner.tenantId,
      userId: owner.userId,
      createdAt: new Date().toISOString(),
      status: 'pending',
      error: null,
    });
    return { isQueued: true, id };
  }
}

export const isQueuedChange = (value: unknown): value is QueuedChange =>
  typeof value === 'object' && value !== null && 'isQueued' in value;

const sendItem = async (item: OutboxItem): Promise<SendOutcome> => {
  try {
    await apiSendKeyed<unknown>(item.method, item.path, item.body, item.id);
    await removeOutboxItem(item.id);
    return 'sent';
  } catch (error) {
    const outcome = classifyError(error);
    if (outcome === 'conflict') {
      await putOutboxItem({
        ...item,
        status: 'conflict',
        error: error instanceof Error ? error.message : String(error),
      });
    }
    return outcome;
  }
};

let running: Promise<number> | null = null;

/** Sends this user's pending changes in order; stops at the first network failure. */
export const syncOutbox = (owner: OutboxOwner): Promise<number> => {
  running ??= (async () => {
    await loadOutbox();
    const mine = outboxSnapshot()
      .filter(
        item =>
          item.status === 'pending' &&
          item.tenantId === owner.tenantId &&
          item.userId === owner.userId
      )
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    let sent = 0;
    for (const item of mine) {
      const outcome = await sendItem(item);
      if (outcome === 'retry' || outcome === 'signed-out') break;
      if (outcome === 'sent') sent += 1;
    }
    return sent;
  })().finally(() => {
    running = null;
  });
  return running;
};

export const retryOutboxItem = async (item: OutboxItem): Promise<void> => {
  await putOutboxItem({ ...item, status: 'pending', error: null });
};

export const discardOutboxItem = (id: string): Promise<void> =>
  removeOutboxItem(id);
