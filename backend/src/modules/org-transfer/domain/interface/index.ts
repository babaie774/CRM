export type DataRow = Record<string, unknown>;

/** Every table of one business, read and replaced as a whole (16.08, 16.14). */
export interface OrgDataRepositoryPort {
  /** Tables that carry tenant_id, minus the ones never transferred. */
  findTenantTables(): Promise<string[]>;
  countRows(table: string, tenantId: string): Promise<number>;
  /** Rows after the given id, in id order; tables without an id come in one batch. */
  readRows(
    table: string,
    tenantId: string,
    afterId: string | null,
    limit: number
  ): Promise<DataRow[]>;
  findFileKeys(tenantId: string): Promise<string[]>;
  /**
   * In one transaction: removes the business's rows from every table, closes
   * all sign-ins, then inserts the rows the source gives, table by table.
   */
  replaceAll(
    tenantId: string,
    tables: string[],
    rows: AsyncIterable<{ table: string; rows: DataRow[] }>
  ): Promise<void>;
}

export const ORG_DATA_REPOSITORY_TOKEN = Symbol('ORG_DATA_REPOSITORY_TOKEN');
