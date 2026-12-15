import { TenantStorePort } from '@modules/base/repository/domain/interface';

import { CustomReport } from '../entity';
import { BuiltQuery } from '../util';

export type ReportBuilderStorePort = TenantStorePort;
export const REPORT_BUILDER_STORE_PORT = Symbol('REPORT_BUILDER_STORE_PORT');

/** Runs a query made by report-sql.util; read only. */
export interface ReportQueryRepositoryPort {
  run(query: BuiltQuery): Promise<Record<string, unknown>[]>;
}
export const REPORT_QUERY_REPOSITORY_TOKEN = Symbol(
  'REPORT_QUERY_REPOSITORY_TOKEN'
);

/** Worker only: scheduled reports of every business, marked by id. */
export interface ReportScheduleRepositoryPort {
  findScheduled(limit: number): Promise<CustomReport[]>;
  markSent(id: string, at: Date): Promise<void>;
}
export const REPORT_SCHEDULE_REPOSITORY_TOKEN = Symbol(
  'REPORT_SCHEDULE_REPOSITORY_TOKEN'
);
