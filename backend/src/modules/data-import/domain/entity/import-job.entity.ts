import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { IMPORT_FILE_NAME_MAX_LENGTH } from '../constant';
import {
  ImportJobStatus,
  ImportMoneyUnit,
  ImportProblem,
  ImportSource,
} from '../enum';

/** A refused cell, by row number in the file (header is row 1). */
export interface ImportRowProblem {
  row: number;
  field: string;
  problem: ImportProblem;
}

/** A checked row still to import, with its row number in the file. */
export interface ImportPendingRow {
  row: number;
  values: Partial<Record<string, string>>;
}

export interface ImportSkippedRow {
  row: number;
  reason: string;
}

/** One file brought over from another CRM or Excel (01.13, 16.07). */
@Entity({ name: 'import_job' })
@Index('idx_import_job_tenant_created', ['tenantId', 'createdAt'])
export class ImportJob extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: 20 })
  source!: ImportSource;

  /** contacts, deals, invoices or activities. */
  @Column({ type: 'varchar', length: 40 })
  target!: string;

  @Column({
    name: 'file_name',
    type: 'varchar',
    length: IMPORT_FILE_NAME_MAX_LENGTH,
  })
  fileName!: string;

  @Column({ type: 'varchar', length: 20 })
  status!: ImportJobStatus;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  header!: string[];

  /** Column index per field key, null when the field is left out. */
  @Column({ type: 'jsonb', default: () => "'{}'" })
  mapping!: Record<string, number | null>;

  @Column({ name: 'money_unit', type: 'varchar', length: 10 })
  moneyUnit!: ImportMoneyUnit;

  @Column({ name: 'is_duplicate_allowed', type: 'boolean', default: false })
  isDuplicateAllowed!: boolean;

  @Column({ name: 'total_rows', type: 'int', default: 0 })
  totalRows!: number;

  @Column({ name: 'valid_rows', type: 'int', default: 0 })
  validRows!: number;

  @Column({ name: 'problem_count', type: 'int', default: 0 })
  problemCount!: number;

  /** The first problems, for the screen and the error report. */
  @Column({ type: 'jsonb', default: () => "'[]'" })
  problems!: ImportRowProblem[];

  /** Checked rows not imported yet; emptied as the import runs. */
  @Column({ type: 'jsonb', default: () => "'[]'", select: false })
  pending!: ImportPendingRow[];

  @Column({ name: 'created_count', type: 'int', default: 0 })
  createdCount!: number;

  @Column({ name: 'skipped_count', type: 'int', default: 0 })
  skippedCount!: number;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  skipped!: ImportSkippedRow[];

  @Column({ name: 'created_by', type: 'uuid' })
  createdBy!: string;

  @Column({ name: 'finished_at', type: 'timestamptz', nullable: true })
  finishedAt!: Date | null;
}
