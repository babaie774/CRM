export interface IdempotencyScope {
  tenantId: string;
  userId: string;
  key: string;
}

export interface StoredAnswer {
  method: string;
  path: string;
  body: unknown;
}

export interface IdempotencyRepositoryPort {
  find(scope: IdempotencyScope): Promise<StoredAnswer | null>;
  /** Keeps the first answer; a second save of the same key is ignored. */
  save(scope: IdempotencyScope, answer: StoredAnswer): Promise<void>;
  /** Worker: removes keys of every business older than `before`. */
  removeOlderThan(before: Date): Promise<void>;
}

export const IDEMPOTENCY_REPOSITORY_TOKEN = Symbol(
  'IDEMPOTENCY_REPOSITORY_TOKEN'
);
