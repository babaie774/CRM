import { Page, PageRequest } from '@modules/base/repository/domain/interface';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Inject, Injectable } from '@nestjs/common';

import { AuditLog } from '../../domain/entity';
import { AuditAction } from '../../domain/enum';
import {
  AUDIT_LOG_REPOSITORY_TOKEN,
  AuditLogRepositoryPort,
} from '../../domain/interface';

export interface AuditEventInput {
  entityType: string;
  entityId: string | null;
  action: AuditAction;
  tenantId?: string | null;
  actorUserId?: string | null;
  ipAddress?: string | null;
}

type Snapshot = object;

const SESSION_ENTITY = 'session';

const IGNORED_FIELDS = new Set([
  'updatedAt',
  'createdAt',
  'deletedAt',
  'tenantId',
]);

const toText = (value: unknown): string | null => {
  if (value === null || value === undefined) return null;
  if (value instanceof Date) return value.toISOString();
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
};

/**
 * Writes the change history. Business modules call it after a change with
 * the row before and after; each changed field becomes one audit row.
 */
@Injectable()
export class AuditService {
  constructor(
    @Inject(AUDIT_LOG_REPOSITORY_TOKEN)
    private readonly logs: AuditLogRepositoryPort,
    private readonly context: RequestContextService
  ) {}

  async recordEvent(event: AuditEventInput): Promise<void> {
    const actor = this.context.findActor();
    await this.logs.insertMany([
      {
        tenantId:
          event.tenantId !== undefined
            ? event.tenantId
            : (actor?.tenantId ?? null),
        actorUserId:
          event.actorUserId !== undefined
            ? event.actorUserId
            : (actor?.userId ?? null),
        entityType: event.entityType,
        entityId: event.entityId,
        action: event.action,
        ipAddress: event.ipAddress ?? null,
      },
    ]);
  }

  async recordChanges(
    entityType: string,
    before: Snapshot,
    after: Snapshot & { id: string }
  ): Promise<void> {
    const actor = this.context.getActor();
    const previous = before as Record<string, unknown>;
    const next = after as Record<string, unknown>;
    const rows = Object.keys(next)
      .filter(field => !IGNORED_FIELDS.has(field))
      .map(field => ({
        field,
        oldValue: toText(previous[field]),
        newValue: toText(next[field]),
      }))
      .filter(change => change.oldValue !== change.newValue)
      .map(change => ({
        tenantId: actor.tenantId,
        actorUserId: actor.userId,
        entityType,
        entityId: after.id,
        action: AuditAction.UPDATE,
        fieldName: change.field,
        oldValue: change.oldValue,
        newValue: change.newValue,
      }));
    await this.logs.insertMany(rows);
  }

  findEntityHistory(
    entityType: string,
    entityId: string,
    page: PageRequest
  ): Promise<Page<AuditLog>> {
    return this.logs.findPage(
      { tenantId: this.context.getTenantId(), entityType, entityId },
      page
    );
  }

  findSecurityEvents(page: PageRequest): Promise<Page<AuditLog>> {
    return this.logs.findPage(
      { tenantId: this.context.getTenantId(), entityType: SESSION_ENTITY },
      page
    );
  }
}
