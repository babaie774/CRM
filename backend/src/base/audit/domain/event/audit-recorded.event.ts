import { AuditAction } from '../enum';

export const AUDIT_RECORDED_EVENT = 'audit.recorded';

/** Sent after a change is written to the history; webhooks listen to it (16.05). */
export interface AuditRecordedEvent {
  tenantId: string;
  entityType: string;
  entityId: string;
  action: AuditAction;
  actorUserId: string | null;
  occurredAt: Date;
  /** Fields that changed, for updates; workflows can wait for one (10.01). */
  changedFields?: string[];
}
