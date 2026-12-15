import { Injectable } from '@nestjs/common';
import { DataSource, QueryRunner } from 'typeorm';

import { CLEARED_TABLES, NOT_TRANSFERRED_TABLES } from '../../domain/constant';
import { DataRow, OrgDataRepositoryPort } from '../../domain/interface';

const SAFE_NAME = /^[a-z_][a-z0-9_]*$/;

/** Table and column names come from the catalog; anything else never reaches SQL. */
const quoted = (name: string): string => {
  if (!SAFE_NAME.test(name)) throw new Error(`Unsafe SQL name: ${name}`);
  return `"${name}"`;
};

/**
 * Reads and replaces one business's rows in every tenant table. Every
 * statement names tenant_id; table names are checked against the catalog.
 */
@Injectable()
export class OrgDataRepository implements OrgDataRepositoryPort {
  private readonly columns = new Map<string, Set<string>>();

  constructor(private readonly dataSource: DataSource) {}

  async findTenantTables(): Promise<string[]> {
    const rows: { table_name: string }[] = await this.dataSource.query(
      `SELECT c.table_name FROM information_schema.columns c
       JOIN information_schema.tables t
         ON t.table_name = c.table_name AND t.table_schema = c.table_schema
       WHERE c.table_schema = 'public' AND c.column_name = 'tenant_id'
         AND t.table_type = 'BASE TABLE'
       ORDER BY c.table_name`
    );
    const skipped = new Set([...NOT_TRANSFERRED_TABLES, ...CLEARED_TABLES]);
    return rows
      .map(row => row.table_name)
      .filter(name => SAFE_NAME.test(name) && !skipped.has(name));
  }

  async countRows(table: string, tenantId: string): Promise<number> {
    const [row]: { count: string }[] = await this.dataSource.query(
      `SELECT count(*)::text AS count FROM ${quoted(table)} WHERE tenant_id = $1`,
      [tenantId]
    );
    return Number(row?.count ?? 0);
  }

  async readRows(
    table: string,
    tenantId: string,
    afterId: string | null,
    limit: number
  ): Promise<DataRow[]> {
    const name = quoted(table);
    if (!(await this.columnsOf(table)).has('id')) {
      if (afterId !== null) return [];
      const all: { row: DataRow }[] = await this.dataSource.query(
        `SELECT to_jsonb(t) AS row FROM ${name} t WHERE t.tenant_id = $1`,
        [tenantId]
      );
      return all.map(item => item.row);
    }
    const rows: { row: DataRow }[] = await this.dataSource.query(
      `SELECT to_jsonb(t) AS row FROM ${name} t
       WHERE t.tenant_id = $1 AND ($2::text IS NULL OR t.id::text > $2)
       ORDER BY t.id::text LIMIT $3`,
      [tenantId, afterId, limit]
    );
    return rows.map(item => item.row);
  }

  async findFileKeys(tenantId: string): Promise<string[]> {
    const rows: { storage_key: string }[] = await this.dataSource.query(
      'SELECT storage_key FROM attachment WHERE tenant_id = $1',
      [tenantId]
    );
    return rows.map(row => row.storage_key);
  }

  async replaceAll(
    tenantId: string,
    tables: string[],
    source: AsyncIterable<{ table: string; rows: DataRow[] }>
  ): Promise<void> {
    const runner = this.dataSource.createQueryRunner();
    await runner.connect();
    await runner.startTransaction();
    try {
      for (const table of [...tables, ...CLEARED_TABLES]) {
        await runner.query(
          `DELETE FROM ${quoted(table)} WHERE tenant_id = $1`,
          [tenantId]
        );
      }
      for await (const batch of source) {
        await this.insert(runner, batch.table, batch.rows, tenantId);
      }
      await runner.commitTransaction();
    } catch (error) {
      await runner.rollbackTransaction();
      throw error;
    } finally {
      await runner.release();
    }
  }

  /** Only the columns both sides know; missing ones take the table default. */
  private async insert(
    runner: QueryRunner,
    table: string,
    rows: DataRow[],
    tenantId: string
  ): Promise<void> {
    const known = await this.columnsOf(table);
    const names = Object.keys(rows[0] ?? {}).filter(name => known.has(name));
    if (names.length === 0) return;
    const list = names.map(quoted).join(', ');
    await runner.query(
      `INSERT INTO ${quoted(table)} (${list})
       SELECT ${list} FROM jsonb_populate_recordset(NULL::${quoted(table)}, $1::jsonb)
       WHERE tenant_id = $2`,
      [JSON.stringify(rows), tenantId]
    );
  }

  private async columnsOf(table: string): Promise<Set<string>> {
    const known = this.columns.get(table);
    if (known) return known;
    const rows: { column_name: string }[] = await this.dataSource.query(
      `SELECT column_name FROM information_schema.columns
       WHERE table_schema = 'public' AND table_name = $1`,
      [table]
    );
    const names = new Set(rows.map(row => row.column_name));
    this.columns.set(table, names);
    return names;
  }
}
