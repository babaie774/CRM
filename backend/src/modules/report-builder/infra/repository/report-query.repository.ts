import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

import { ReportQueryRepositoryPort } from '../../domain/interface';
import { BuiltQuery } from '../../domain/util';

/**
 * Read-only runner for custom reports and metrics (13.14, 13.16). The SQL is
 * built from a column whitelist and always filters on tenant_id = $1.
 */
@Injectable()
export class ReportQueryRepository implements ReportQueryRepositoryPort {
  constructor(private readonly dataSource: DataSource) {}

  run(query: BuiltQuery): Promise<Record<string, unknown>[]> {
    return this.dataSource.query<Record<string, unknown>[]>(
      query.sql,
      query.params
    );
  }
}
