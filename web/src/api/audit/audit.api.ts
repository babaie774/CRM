import { apiPage } from '../http/request';
import { useTenantQuery } from '../shared/tenant-query';

export type AuditAction =
  | 'create'
  | 'update'
  | 'delete'
  | 'restore'
  | 'merge'
  | 'login'
  | 'login_failed'
  | 'logout'
  | 'export';

export interface AuditEntry {
  id: string;
  actorUserId: string | null;
  entityType: string;
  entityId: string;
  action: AuditAction;
  fieldName: string | null;
  oldValue: string | null;
  newValue: string | null;
  ipAddress: string | null;
  createdAt: string;
}

const AUDIT_AREA = 'audit';
const PAGE_LIMIT = 20;

/** Who changed what on one record, newest first (01.11). */
export const useAuditHistoryQuery = (
  entityType: string,
  entityId: string,
  page: number
) =>
  useTenantQuery([AUDIT_AREA, 'history', entityType, entityId, page], () =>
    apiPage<AuditEntry>('/audit-logs', {
      entityType,
      entityId,
      page,
      limit: PAGE_LIMIT,
    })
  );

/** Sign-ins, failed sign-ins, sign-outs and exports, for managers (12.08). */
export const useSecurityEventsQuery = (page: number, isEnabled = true) =>
  useTenantQuery(
    [AUDIT_AREA, 'security', page],
    () =>
      apiPage<AuditEntry>('/audit-logs/security', { page, limit: PAGE_LIMIT }),
    { isEnabled }
  );
