import { AuditAction } from '@modules/base/audit/domain/enum';
import { AuditService } from '@modules/base/audit/use-case/service';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { Page } from '@modules/base/repository/domain/interface';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  TENANT_LOOKUP_PORT,
  TenantLookupPort,
} from '@modules/tenant/use-case/port';

import { Inject, Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';

import {
  AUDIT_ENTITY_SESSION,
  AUDIT_ENTITY_SUPPORT_ACCESS,
  IDENTITY_MESSAGES,
} from '../../domain/constant';
import { SupportAccess } from '../../domain/entity';
import { SupportAccessStatus } from '../../domain/enum';
import {
  SUPPORT_ACCESS_REQUESTED_EVENT,
  SupportAccessRequestedEvent,
} from '../../domain/event';
import {
  PLATFORM_STAFF_REPOSITORY_TOKEN,
  PlatformStaffRepositoryPort,
  SESSION_REPOSITORY_TOKEN,
  SessionRepositoryPort,
  SUPPORT_ACCESS_REPOSITORY_TOKEN,
  SupportAccessFilter,
  SupportAccessRepositoryPort,
} from '../../domain/interface';
import {
  RequestSupportAccessRequestDto,
  SupportAccessQueryRequestDto,
  SupportAccessResponseDto,
} from '../dto';

import { AuthService, ClientInfo, IssuedTokens } from './auth.service';

const MS_IN_HOUR = 3_600_000;

/**
 * Support login with the customer's permission (29.06): staff ask, the
 * tenant owner approves for a few hours, staff enter as a MANAGER, and
 * every step is a security event in the tenant audit log.
 */
@Injectable()
export class SupportAccessService {
  constructor(
    @Inject(SUPPORT_ACCESS_REPOSITORY_TOKEN)
    private readonly grants: SupportAccessRepositoryPort,
    @Inject(PLATFORM_STAFF_REPOSITORY_TOKEN)
    private readonly staff: PlatformStaffRepositoryPort,
    @Inject(SESSION_REPOSITORY_TOKEN)
    private readonly sessions: SessionRepositoryPort,
    @Inject(TENANT_LOOKUP_PORT) private readonly tenants: TenantLookupPort,
    private readonly auth: AuthService,
    private readonly audit: AuditService,
    private readonly events: EventEmitter2,
    private readonly context: RequestContextService
  ) {}

  async request(
    input: RequestSupportAccessRequestDto
  ): Promise<SupportAccessResponseDto> {
    const staffId = this.context.getUserId();
    const [tenant, staff] = await Promise.all([
      this.tenants.findAccessById(input.tenantId),
      this.staff.findById(staffId),
    ]);
    if (!tenant || !staff) {
      throw AppException.notFound(IDENTITY_MESSAGES.SUPPORT_ACCESS_NOT_FOUND);
    }
    if (await this.grants.findOpen(staffId, input.tenantId)) {
      throw AppException.conflict(IDENTITY_MESSAGES.SUPPORT_ACCESS_OPEN);
    }
    const grant = await this.grants.save({
      tenantId: input.tenantId,
      staffId,
      reason: input.reason.trim(),
      hours: input.hours,
    });
    await this.record(grant, AuditAction.CREATE);
    const event: SupportAccessRequestedEvent = {
      tenantId: grant.tenantId,
      supportAccessId: grant.id,
      staffName: staff.fullName,
      reason: grant.reason,
    };
    await this.events.emitAsync(SUPPORT_ACCESS_REQUESTED_EVENT, event);
    return (await this.toResponses([grant]))[0];
  }

  /** Staff see their own requests; ADMIN may filter by tenant. */
  findForStaff(
    query: SupportAccessQueryRequestDto
  ): Promise<Page<SupportAccessResponseDto>> {
    return this.findPage(
      {
        tenantId: query.tenantId,
        staffId: this.context.getUserId(),
        status: query.status,
      },
      query
    );
  }

  findForTenant(
    query: SupportAccessQueryRequestDto
  ): Promise<Page<SupportAccessResponseDto>> {
    return this.findPage(
      { tenantId: this.context.getTenantId(), status: query.status },
      query
    );
  }

  async approve(id: string): Promise<SupportAccessResponseDto> {
    const grant = await this.getPendingOfTenant(id);
    const now = new Date();
    return this.decide(grant, {
      status: SupportAccessStatus.APPROVED,
      decidedAt: now,
      expiresAt: new Date(now.getTime() + grant.hours * MS_IN_HOUR),
    });
  }

  async deny(id: string): Promise<SupportAccessResponseDto> {
    const grant = await this.getPendingOfTenant(id);
    return this.decide(grant, {
      status: SupportAccessStatus.DENIED,
      decidedAt: new Date(),
    });
  }

  async revoke(id: string): Promise<SupportAccessResponseDto> {
    const grant = await this.getOfTenant(id);
    if (grant.status !== SupportAccessStatus.APPROVED) {
      throw AppException.badRequest(
        IDENTITY_MESSAGES.SUPPORT_ACCESS_NOT_APPROVED
      );
    }
    await this.sessions.revokeForSupportAccess(grant.id);
    return this.decide(grant, { status: SupportAccessStatus.REVOKED });
  }

  async enter(id: string, client: ClientInfo): Promise<IssuedTokens> {
    const staffId = this.context.getUserId();
    const grant = await this.grants.findById(id);
    if (!grant || grant.staffId !== staffId) {
      throw AppException.notFound(IDENTITY_MESSAGES.SUPPORT_ACCESS_NOT_FOUND);
    }
    if (await this.expireIfOver(grant)) {
      throw AppException.badRequest(
        IDENTITY_MESSAGES.SUPPORT_ACCESS_NOT_APPROVED
      );
    }
    const issued = await this.auth.openSupportSession(
      staffId,
      grant.tenantId,
      grant.id,
      client
    );
    await this.grants.save({
      ...grant,
      lastEnteredAt: new Date(),
      entryCount: grant.entryCount + 1,
    });
    await this.audit.recordEvent({
      entityType: AUDIT_ENTITY_SESSION,
      entityId: staffId,
      action: AuditAction.LOGIN,
      tenantId: grant.tenantId,
      actorUserId: staffId,
      ipAddress: client.ipAddress,
    });
    await this.record(grant, AuditAction.LOGIN, client.ipAddress);
    return issued;
  }

  /** An approval past its end becomes expired; returns true when it cannot be used. */
  private async expireIfOver(grant: SupportAccess): Promise<boolean> {
    if (grant.status !== SupportAccessStatus.APPROVED) return true;
    if (grant.expiresAt && grant.expiresAt.getTime() > Date.now()) {
      return false;
    }
    await this.grants.save({ ...grant, status: SupportAccessStatus.EXPIRED });
    return true;
  }

  private async decide(
    grant: SupportAccess,
    change: Partial<SupportAccess>
  ): Promise<SupportAccessResponseDto> {
    const saved = await this.grants.save({
      ...grant,
      ...change,
      decidedByUserId: this.context.getUserId(),
    });
    await this.record(saved, AuditAction.UPDATE);
    return (await this.toResponses([saved]))[0];
  }

  private async getOfTenant(id: string): Promise<SupportAccess> {
    const grant = await this.grants.findById(id);
    if (!grant || grant.tenantId !== this.context.getTenantId()) {
      throw AppException.notFound(IDENTITY_MESSAGES.SUPPORT_ACCESS_NOT_FOUND);
    }
    return grant;
  }

  private async getPendingOfTenant(id: string): Promise<SupportAccess> {
    const grant = await this.getOfTenant(id);
    if (grant.status !== SupportAccessStatus.PENDING) {
      throw AppException.badRequest(
        IDENTITY_MESSAGES.SUPPORT_ACCESS_NOT_PENDING
      );
    }
    return grant;
  }

  private record(
    grant: SupportAccess,
    action: AuditAction,
    ipAddress: string | null = null
  ): Promise<void> {
    return this.audit.recordEvent({
      entityType: AUDIT_ENTITY_SUPPORT_ACCESS,
      entityId: grant.id,
      action,
      tenantId: grant.tenantId,
      ipAddress,
    });
  }

  private async findPage(
    filter: SupportAccessFilter,
    query: SupportAccessQueryRequestDto
  ): Promise<Page<SupportAccessResponseDto>> {
    const page = await this.grants.findPage(filter, query.toPageRequest());
    return { ...page, items: await this.toResponses(page.items) };
  }

  private async toResponses(
    rows: SupportAccess[]
  ): Promise<SupportAccessResponseDto[]> {
    const staff = await this.staff.findByIds([
      ...new Set(rows.map(row => row.staffId)),
    ]);
    const staffNames = new Map(staff.map(item => [item.id, item.fullName]));
    const tenantNames = new Map<string, string | null>();
    for (const tenantId of new Set(rows.map(row => row.tenantId))) {
      const tenant = await this.tenants.findAccessById(tenantId);
      tenantNames.set(tenantId, tenant?.name ?? null);
    }
    return rows.map(row =>
      SupportAccessResponseDto.fromEntity(row, {
        tenantName: tenantNames.get(row.tenantId) ?? null,
        staffName: staffNames.get(row.staffId) ?? null,
      })
    );
  }
}
