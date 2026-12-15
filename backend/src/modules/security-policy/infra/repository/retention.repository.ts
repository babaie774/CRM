import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

import { RetentionRepositoryPort } from '../../domain/interface';

/**
 * Worker only (12.11). Each statement joins the log row to the policy of the
 * same tenant, so a business's own keep period decides; rows are never returned.
 */
const purgeSql = (table: string, keepColumn: string): string => `
  DELETE FROM ${table} WHERE id IN (
    SELECT log.id FROM ${table} log
    JOIN security_policy policy
      ON policy.tenant_id = log.tenant_id AND policy.deleted_at IS NULL
    WHERE policy.${keepColumn} IS NOT NULL
      AND log.created_at < now() - make_interval(days => policy.${keepColumn})
    LIMIT $1
  )`;

const AUDIT_PURGE = purgeSql('audit_log', 'audit_keep_days');
const MESSAGE_PURGE = purgeSql('message_log', 'message_keep_days');

@Injectable()
export class RetentionRepository implements RetentionRepositoryPort {
  constructor(private readonly dataSource: DataSource) {}

  purgeAuditLog(batchSize: number): Promise<number> {
    return this.run(AUDIT_PURGE, batchSize);
  }

  purgeMessageLog(batchSize: number): Promise<number> {
    return this.run(MESSAGE_PURGE, batchSize);
  }

  private async run(sql: string, batchSize: number): Promise<number> {
    const result = await this.dataSource.query<unknown>(sql, [batchSize]);
    const affected: unknown = Array.isArray(result) ? result[1] : 0;
    return typeof affected === 'number' ? affected : 0;
  }
}
