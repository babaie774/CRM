import { Page, PageRequest } from '@modules/base/repository/domain/interface';

import { AuditLog } from '../entity';

export interface AuditLogFilter {
  tenantId: string;
  entityType: string;
  entityId?: string;
}

export interface AuditLogRepositoryPort {
  insertMany(rows: Partial<AuditLog>[]): Promise<void>;
  findPage(where: AuditLogFilter, page: PageRequest): Promise<Page<AuditLog>>;
}

export const AUDIT_LOG_REPOSITORY_TOKEN = Symbol('AUDIT_LOG_REPOSITORY_TOKEN');
