import { TenantStorePort } from '@modules/base/repository/domain/interface';

import { ImportPendingRow } from '../entity';

export type ImportStorePort = TenantStorePort;
export const IMPORT_STORE_PORT = Symbol('IMPORT_STORE_PORT');

/** The checked rows of a job, kept apart from its summary. */
export interface ImportRowsRepositoryPort {
  append(jobId: string, rows: ImportPendingRow[]): Promise<void>;
  /** The first rows still to import, in file order. */
  peek(jobId: string, count: number): Promise<ImportPendingRow[]>;
  /** Drops the first rows once they were imported. */
  drop(jobId: string, count: number): Promise<void>;
  clear(jobId: string): Promise<void>;
}
export const IMPORT_ROWS_REPOSITORY_TOKEN = Symbol(
  'IMPORT_ROWS_REPOSITORY_TOKEN'
);
