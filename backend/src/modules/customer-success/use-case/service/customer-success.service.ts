import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { Page } from '@modules/base/repository/domain/interface';
import {
  TENANT_ADMIN_PORT,
  TenantAdminPort,
} from '@modules/tenant/use-case/port';

import { Inject, Injectable, Logger } from '@nestjs/common';

import {
  CUSTOMER_SUCCESS_MESSAGES as M,
  INACTIVE_DAYS,
  USAGE_DROP_MIN_USERS,
  USAGE_DROP_RATIO,
} from '../../domain/constant';
import { FollowUpReason, FollowUpStatus } from '../../domain/enum';
import {
  SUCCESS_REPOSITORY_TOKEN,
  SuccessRepositoryPort,
  TenantActivity,
  USAGE_REPOSITORY_TOKEN,
  UsageRepositoryPort,
} from '../../domain/interface';
import {
  FollowUpQueryRequestDto,
  FollowUpResponseDto,
  StaffMemberResponseDto,
} from '../dto';

const DAY_MS = 86_400_000;

/** Why a customer needs a call, or null when its use looks fine (29.05). */
export const followUpReason = (
  row: TenantActivity,
  now = Date.now()
): FollowUpReason | null => {
  if (
    row.previousActiveUsers >= USAGE_DROP_MIN_USERS &&
    row.activeUsers < row.previousActiveUsers * USAGE_DROP_RATIO
  ) {
    return FollowUpReason.USAGE_DROP;
  }
  const lastActive = row.lastActiveDay ? Date.parse(row.lastActiveDay) : 0;
  if (row.lastActiveDay && now - lastActive > INACTIVE_DAYS * DAY_MS) {
    return FollowUpReason.INACTIVE;
  }
  return null;
};

/** Customer success owners and follow-ups when use falls (29.05). */
@Injectable()
export class CustomerSuccessService {
  private readonly logger = new Logger(CustomerSuccessService.name);

  constructor(
    @Inject(USAGE_REPOSITORY_TOKEN) private readonly usage: UsageRepositoryPort,
    @Inject(SUCCESS_REPOSITORY_TOKEN)
    private readonly success: SuccessRepositoryPort,
    @Inject(TENANT_ADMIN_PORT) private readonly tenants: TenantAdminPort
  ) {}

  staff(): Promise<StaffMemberResponseDto[]> {
    return this.usage.staff();
  }

  async setOwner(tenantId: string, userId: string | null): Promise<void> {
    if (!(await this.tenants.findSummary(tenantId))) {
      throw AppException.notFound(M.CUSTOMER_NOT_FOUND);
    }
    if (userId && !(await this.usage.staff()).some(row => row.id === userId)) {
      throw AppException.badRequest(M.STAFF_NOT_FOUND);
    }
    await this.success.saveOwner(tenantId, userId);
  }

  async followUps(
    query: FollowUpQueryRequestDto
  ): Promise<Page<FollowUpResponseDto>> {
    const page = await this.success.findFollowUps(query.status, {
      page: query.page,
      limit: query.limit,
    });
    const summaries = await Promise.all(
      [...new Set(page.items.map(row => row.tenantId))].map(id =>
        this.tenants.findSummary(id)
      )
    );
    const names = new Map(
      summaries.flatMap(row => (row ? [[row.id, row.name]] : []))
    );
    return {
      ...page,
      items: page.items.map(row =>
        FollowUpResponseDto.fromEntity(row, names.get(row.tenantId) ?? null)
      ),
    };
  }

  async markDone(id: string): Promise<FollowUpResponseDto> {
    const row = await this.success.findFollowUp(id);
    if (!row) throw AppException.notFound(M.FOLLOW_UP_NOT_FOUND);
    row.status = FollowUpStatus.DONE;
    row.doneAt ??= new Date();
    const saved = await this.success.saveFollowUp(row);
    const summary = await this.tenants.findSummary(row.tenantId);
    return FollowUpResponseDto.fromEntity(saved, summary?.name ?? null);
  }

  /** Daily: a follow-up for each customer whose use fell, once until done. */
  async checkUsage(): Promise<number> {
    let created = 0;
    for (const row of await this.usage.activity()) {
      const reason = followUpReason(row);
      if (!reason || (await this.success.hasOpenFollowUp(row.tenantId))) {
        continue;
      }
      await this.success.saveFollowUp({
        tenantId: row.tenantId,
        reason,
        activeUsers: row.activeUsers,
        previousActiveUsers: row.previousActiveUsers,
        ownerUserId: await this.success.findOwner(row.tenantId),
        status: FollowUpStatus.OPEN,
        note: null,
        doneAt: null,
      });
      created += 1;
    }
    if (created) this.logger.log(`Customer follow-ups created: ${created}`);
    return created;
  }
}
