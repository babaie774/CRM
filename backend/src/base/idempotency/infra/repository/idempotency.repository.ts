import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

import {
  IdempotencyRepositoryPort,
  IdempotencyScope,
  StoredAnswer,
} from '../../domain/interface';

/** Answers kept per business, user and key (15.14). */
@Injectable()
export class IdempotencyRepository implements IdempotencyRepositoryPort {
  constructor(@InjectDataSource() private readonly data: DataSource) {}

  async find(scope: IdempotencyScope): Promise<StoredAnswer | null> {
    const rows = await this.data.query<StoredAnswer[]>(
      `SELECT method, path, body FROM idempotency_record
       WHERE tenant_id = $1 AND user_id = $2 AND key = $3 LIMIT 1`,
      [scope.tenantId, scope.userId, scope.key]
    );
    return rows[0] ?? null;
  }

  async save(scope: IdempotencyScope, answer: StoredAnswer): Promise<void> {
    await this.data.query(
      `INSERT INTO idempotency_record (tenant_id, user_id, key, method, path, body)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (tenant_id, user_id, key) DO NOTHING`,
      [
        scope.tenantId,
        scope.userId,
        scope.key,
        answer.method,
        answer.path,
        JSON.stringify(answer.body ?? null),
      ]
    );
  }

  async removeOlderThan(before: Date): Promise<void> {
    await this.data.query(
      'DELETE FROM idempotency_record WHERE created_at < $1',
      [before]
    );
  }
}
